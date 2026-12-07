import { PREVIEW_PROJECT_ID } from "@/lib/firebase/paths";
import { domainListAfter, previewHostFrom } from "@/lib/firebase/signInApi";
import { previewAccessToken } from "@/lib/firebase/wif";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function readDomains(token: string): Promise<string[]> {
  const url = `https://identitytoolkit.googleapis.com/admin/v2/projects/${PREVIEW_PROJECT_ID}/config`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`auth config read ${res.status}`);
  }
  const body = (await res.json()) as { authorizedDomains?: string[] };
  return body.authorizedDomains ?? [];
}

async function writeDomains(token: string, authorizedDomains: string[]): Promise<void> {
  const url = `https://identitytoolkit.googleapis.com/admin/v2/projects/${PREVIEW_PROJECT_ID}/config?updateMask=authorizedDomains`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ authorizedDomains }),
  });
  if (!res.ok) {
    throw new Error(`auth config write ${res.status}`);
  }
}

function failure(): Response {
  return Response.json({ ok: false, error: "request failed" }, { status: 503 });
}

export async function GET(request: Request): Promise<Response> {
  try {
    const host = previewHostFrom(request.url, request.headers.get("x-forwarded-host"));
    if (!domainListAfter(host, [])) {
      return Response.json({ ok: false, error: "host not allowed" }, { status: 400 });
    }
    const current = await readDomains(await previewAccessToken());
    return Response.json({ ok: true, host, listed: current.includes(host) });
  } catch {
    return failure();
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const host = previewHostFrom(request.url, request.headers.get("x-forwarded-host"));
    if (!domainListAfter(host, [])) {
      return Response.json({ ok: false, error: "host not allowed" }, { status: 400 });
    }
    const token = await previewAccessToken();
    const current = await readDomains(token);
    const authorizedDomains = domainListAfter(host, current);
    if (!authorizedDomains) {
      return Response.json({ ok: false, error: "host not allowed" }, { status: 400 });
    }
    const added = authorizedDomains.length !== current.length;
    if (added) {
      await writeDomains(token, authorizedDomains);
    }
    return Response.json({ ok: true, host, added });
  } catch {
    return failure();
  }
}
