import assert from "node:assert/strict";
import { test } from "node:test";
import { type ProfileClient, readOwnProfile, rejectRedirects } from "./whoami.ts";

const origin = "https://insforge.example";
const owner = "00000000-0000-4000-8000-000000000001";

function token(payload: Record<string, unknown>) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `e30.${body}.sig`;
}

function goodToken() {
  return token({ role: "authenticated", exp: 2_000_000_000, sub: "ignored" });
}

function request(path = "/api/insforge/whoami", authorization = `Bearer ${goodToken()}`) {
  return new Request(`${origin}${path}`, { headers: authorization ? { authorization } : {} });
}

function client(
  options: {
    userId?: string | null;
    error?: unknown;
    row?: { display_name?: string } | null;
    rowError?: unknown;
    throwOn?: "session" | "data";
    calls: string[];
  },
  fetchImpl?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
): ProfileClient {
  return {
    auth: {
      async getCurrentUser() {
        options.calls.push("session");
        if (fetchImpl) {
          try {
            await fetchImpl(`${origin}/api/auth/sessions/current`, {
              redirect: "follow",
              cache: "force-cache",
            });
          } catch (error) {
            if (options.throwOn === "session") {
              throw error;
            }
            return {
              data: { user: null },
              error: options.error ?? { statusCode: 0, error: "NETWORK_ERROR" },
            };
          }
        }
        if (options.throwOn === "session") {
          throw new Error("redirect");
        }
        return {
          data: { user: options.userId === null ? null : { id: options.userId ?? owner } },
          error: options.error ?? null,
        };
      },
    },
    database: {
      from(table) {
        return {
          select(columns) {
            return {
              eq(column, value) {
                return {
                  async maybeSingle() {
                    options.calls.push(`data:${table}:${columns}:${column}:${value}`);
                    if (fetchImpl) {
                      await fetchImpl(`${origin}/api/database/profiles`, {
                        redirect: "follow",
                        cache: "force-cache",
                      });
                    }
                    if (options.throwOn === "data") {
                      throw new Error("upstream");
                    }
                    return {
                      data: options.row === undefined ? { display_name: "Ada" } : options.row,
                      error: options.rowError ?? null,
                    };
                  },
                };
              },
            };
          },
        };
      },
    },
  };
}

async function run(
  input: Request,
  options: Parameters<typeof client>[0] & {
    backendUrl?: string;
    approvedOrigin?: string;
    fetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  }
) {
  const seen: Array<RequestInit | undefined> = [];
  const fetchImpl = (url: RequestInfo | URL, init?: RequestInit) => {
    seen.push(init);
    return options.fetch?.(url, init) ?? Promise.resolve(new Response("unused"));
  };
  const response = await readOwnProfile(input, {
    backendUrl: options.backendUrl === undefined ? origin : options.backendUrl,
    approvedOrigin: options.approvedOrigin === undefined ? origin : options.approvedOrigin,
    fetch: fetchImpl,
    createClient(config) {
      options.calls.push(`client:${config.baseUrl}:${config.isServerMode}`);
      assert.equal(config.isServerMode, true);
      return client(options, config.fetch);
    },
  });
  return { response, seen, calls: options.calls };
}

test("missing configuration does not call the backend", async () => {
  const calls: string[] = [];
  const { response } = await run(request(), { calls, backendUrl: "" });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "not_found" });
  assert.deepEqual(calls, []);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("an unapproved or non-HTTPS origin fails closed", async () => {
  const calls: string[] = [];
  const bad = await run(request(), { calls, backendUrl: "http://insforge.example" });
  assert.equal(bad.response.status, 503);
  const unapproved = await readOwnProfile(request(), {
    backendUrl: origin,
    createClient: () => {
      calls.push("client");
      throw new Error("no");
    },
  });
  assert.equal(unapproved.status, 503);
  assert.deepEqual(calls, []);
});

test("query parameters and missing credentials fail before a client exists", async () => {
  const calls: string[] = [];
  const query = await run(request("/api/insforge/whoami?owner=other"), { calls });
  assert.equal(query.response.status, 400);
  const missing = await run(request("/api/insforge/whoami", ""), { calls });
  assert.equal(missing.response.status, 401);
  assert.deepEqual(calls, []);
});

test("an expired access token is rejected locally", async () => {
  const calls: string[] = [];
  const response = await readOwnProfile(
    request("/api/insforge/whoami", `Bearer ${token({ role: "authenticated", exp: 1 })}`),
    {
      backendUrl: origin,
      approvedOrigin: origin,
      createClient: () => {
        calls.push("client");
        throw new Error("no");
      },
    }
  );
  assert.equal(response.status, 401);
  assert.deepEqual(calls, []);
});

test("a refresh-shaped token is rejected locally", async () => {
  const calls: string[] = [];
  const response = await readOwnProfile(
    request(
      "/api/insforge/whoami",
      `Bearer ${token({ role: "authenticated", exp: 1, type: "refresh" })}`
    ),
    {
      backendUrl: origin,
      approvedOrigin: origin,
      createClient: () => {
        calls.push("client");
        throw new Error("no");
      },
    }
  );
  assert.equal(response.status, 401);
  assert.deepEqual(calls, []);
});

test("a session redirect prevents the data call", async () => {
  const calls: string[] = [];
  const { response, seen } = await run(request(), {
    calls,
    fetch: async () => {
      throw new Error("redirect");
    },
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "unavailable" });
  assert.equal(calls.includes("session"), true);
  assert.equal(
    calls.some((call) => call.startsWith("data:")),
    false
  );
  assert.equal(seen.length, 1);
  assert.equal(seen[0]?.redirect, "error");
  assert.equal(seen[0]?.cache, "no-store");
});

test("a thrown session failure is unavailable and a credential error is unauthorized", async () => {
  const thrown = await run(request(), { calls: [], throwOn: "session" });
  assert.equal(thrown.response.status, 503);
  const invalid = await run(request(), {
    calls: [],
    error: { statusCode: 401, error: "REQUEST_FAILED" },
  });
  assert.equal(invalid.response.status, 401);
  assert.equal(
    invalid.calls.some((call) => call.startsWith("data:")),
    false
  );
});

test("the verified UUID is the only profile lookup", async () => {
  const calls: string[] = [];
  const { response, seen } = await run(request(), { calls, fetch: async () => new Response("ok") });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { profile: { displayName: "Ada" } });
  assert.equal(calls.at(-1), `data:insforge_profiles:display_name:owner_id:${owner}`);
  assert.equal(seen.length, 2);
  assert.equal(
    seen.every((init) => init?.redirect === "error" && init?.cache === "no-store"),
    true
  );
});

test("a missing row is not found and an upstream error is unavailable", async () => {
  const missing = await run(request(), {
    calls: [],
    row: null,
    fetch: async () => new Response("ok"),
  });
  assert.equal(missing.response.status, 404);
  const failed = await run(request(), {
    calls: [],
    rowError: { code: "secret" },
    fetch: async () => new Response("ok"),
  });
  assert.deepEqual(await failed.response.json(), { error: "unavailable" });
});

test("redirect rejection overrides a follow request", async () => {
  let seen = "";
  let cache = "";
  const wrapped = rejectRedirects(async (_input, init) => {
    seen = init?.redirect ?? "";
    cache = init?.cache ?? "";
    return new Response("ok");
  });
  await wrapped("https://insforge.example/session", { redirect: "follow", cache: "force-cache" });
  assert.equal(seen, "error");
  assert.equal(cache, "no-store");
});
