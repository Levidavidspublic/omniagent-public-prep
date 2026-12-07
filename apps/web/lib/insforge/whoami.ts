const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type ProfileClient = {
  auth: {
    getCurrentUser: () => Promise<{
      data: { user: { id?: string } | null };
      error: unknown;
    }>;
  };
  database: {
    from: (table: string) => {
      select: (columns: string) => {
        eq: (
          column: string,
          value: string
        ) => {
          maybeSingle: () => PromiseLike<{
            data: { display_name?: string } | null;
            error: unknown;
          }>;
        };
      };
    };
  };
};

export type WhoamiDeps = {
  backendUrl?: string;
  approvedOrigin?: string;
  fetch?: FetchLike;
  createClient?: (config: {
    baseUrl: string;
    accessToken: string;
    isServerMode: true;
    fetch: FetchLike;
  }) => ProfileClient;
};

export function rejectRedirects(base: FetchLike = fetch): FetchLike {
  return (input, init) => base(input, { ...init, redirect: "error", cache: "no-store" });
}

function response(status: number, body: { error: string } | { profile: { displayName: string } }) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function tokenPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    return null;
  }
  try {
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    const payload = JSON.parse(json) as unknown;
    return payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function unavailableSession(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as { statusCode?: unknown; error?: unknown };
  const code = record.error;
  const status = record.statusCode;
  if (
    code === "REQUEST_TIMEOUT" ||
    code === "NETWORK_ERROR" ||
    code === "UNEXPECTED_ERROR" ||
    code === "PARSE_ERROR"
  ) {
    return true;
  }
  return typeof status === "number" && (status === 0 || status === 408 || status >= 500);
}

function rejectedTokenShape(payload: Record<string, unknown>): boolean {
  const role = payload.role;
  const type = payload.type ?? payload.token_type;
  const exp = payload.exp;
  return (
    role !== "authenticated" ||
    typeof exp !== "number" ||
    !Number.isFinite(exp) ||
    exp * 1000 <= Date.now() ||
    type === "refresh" ||
    type === "admin" ||
    type === "anon"
  );
}

export async function readOwnProfile(request: Request, deps: WhoamiDeps): Promise<Response> {
  const url = new URL(request.url);
  if ([...url.searchParams.keys()].length > 0) {
    return response(400, { error: "invalid_request" });
  }

  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!token || token !== token.trim() || /\s/.test(token)) {
    return response(401, { error: "unauthorized" });
  }

  const backendUrl = deps.backendUrl?.trim();
  if (!backendUrl) {
    return response(404, { error: "not_found" });
  }
  let origin: string;
  try {
    const parsed = new URL(backendUrl);
    origin = parsed.origin;
    if (
      parsed.protocol !== "https:" ||
      parsed.origin !== backendUrl ||
      origin !== deps.approvedOrigin
    ) {
      return response(503, { error: "unavailable" });
    }
  } catch {
    return response(503, { error: "unavailable" });
  }

  const payload = tokenPayload(token);
  if (!payload || rejectedTokenShape(payload)) {
    return response(401, { error: "unauthorized" });
  }
  if (!deps.createClient) {
    return response(503, { error: "unavailable" });
  }

  const client = deps.createClient({
    baseUrl: origin,
    accessToken: token,
    isServerMode: true,
    fetch: rejectRedirects(deps.fetch),
  });

  let userId = "";
  try {
    const session = await client.auth.getCurrentUser();
    if (session.error) {
      const unavailable = unavailableSession(session.error);
      return response(unavailable ? 503 : 401, {
        error: unavailable ? "unavailable" : "unauthorized",
      });
    }
    if (!session.data.user?.id || !UUID.test(session.data.user.id)) {
      return response(401, { error: "unauthorized" });
    }
    userId = session.data.user.id;
  } catch {
    return response(503, { error: "unavailable" });
  }

  try {
    const row = await client.database
      .from("insforge_profiles")
      .select("display_name")
      .eq("owner_id", userId)
      .maybeSingle();
    if (row.error) {
      return response(503, { error: "unavailable" });
    }
    if (!row.data?.display_name) {
      return response(404, { error: "not_found" });
    }
    return response(200, { profile: { displayName: row.data.display_name } });
  } catch {
    return response(503, { error: "unavailable" });
  }
}
