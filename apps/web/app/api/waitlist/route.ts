import { NextResponse } from "next/server";
import { joinInsforgeWaitlist } from "@/lib/data/waitlist";
import { bodyFields, callerKey, sameOrigin, wantsJson } from "@/lib/noir/http";
import { normaliseEmail, waitlistId } from "@/lib/noir/ids";
import { requestLang } from "@/lib/noir/request";
import { noirStore, waitlistRateLimitStore } from "@/lib/noir/storeSelect";
import { ensureVisitor } from "@/lib/noir/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const JOINS_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;

type Problem = "origin" | "email" | "rate" | "unavailable";

const STATUS: Record<Problem, number> = { origin: 403, email: 400, rate: 429, unavailable: 503 };

function refuse(
  request: Request,
  problem: Problem,
  corsOrigin: string | null = null
): NextResponse {
  if (wantsJson(request)) {
    return withCors(
      NextResponse.json({ ok: false, error: problem }, { status: STATUS[problem] }),
      corsOrigin
    );
  }
  // A plain form post (no script): send the visitor back to the form with the reason.
  return withCors(
    NextResponse.redirect(new URL(`/?join=${problem}#join`, request.url), 303),
    corsOrigin
  );
}

function allowedCrossOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");
  const configured = process.env.WAITLIST_ALLOWED_ORIGIN?.trim();
  if (!origin || !configured || origin !== configured) {
    return null;
  }
  try {
    return new URL(configured).origin === configured ? configured : null;
  } catch {
    return null;
  }
}

function withCors(response: NextResponse, origin: string | null): NextResponse {
  if (origin) {
    response.headers.set("access-control-allow-origin", origin);
    response.headers.set("vary", "Origin");
  }
  return response;
}

export async function OPTIONS(request: Request): Promise<NextResponse> {
  const origin = allowedCrossOrigin(request);
  if (!origin) {
    return new NextResponse(null, { status: 403 });
  }
  const response = new NextResponse(null, { status: 204 });
  response.headers.set("access-control-allow-methods", "POST");
  response.headers.set("access-control-allow-headers", "Content-Type");
  return withCors(response, origin);
}

/** Join the waitlist. Works as a JSON call and as a plain form post. */
export async function POST(request: Request) {
  const corsOrigin = allowedCrossOrigin(request);
  if (!sameOrigin(request) && !corsOrigin) {
    return refuse(request, "origin");
  }
  const fields = await bodyFields(request);
  // A filled hidden field is a bot filling every input; real visitors never see it.
  if (typeof fields.hp_extra === "string" && fields.hp_extra.length > 0) {
    return refuse(request, "email", corsOrigin);
  }
  const email = normaliseEmail(fields.email);
  if (!email) {
    return refuse(request, "email", corsOrigin);
  }
  try {
    const store = noirStore();
    const limiter = waitlistRateLimitStore();
    const now = Date.now();
    if (!(await limiter.allow(callerKey(request, "join"), JOINS_PER_WINDOW, WINDOW_MS, now))) {
      return refuse(request, "rate", corsOrigin);
    }
    if (process.env.OMNI_DATA_STORE === "insforge") {
      await joinInsforgeWaitlist(email, "coming-soon");
    } else {
      const visitor = await ensureVisitor();
      await store.joinWaitlist({
        id: waitlistId(email),
        email,
        lang: await requestLang(),
        visitorHash: visitor,
        now,
      });
    }
  } catch {
    // The store is not reachable (for example the keyless login is not set up yet).
    return refuse(request, "unavailable", corsOrigin);
  }
  // The answer is the same whether the address was new or already on the list.
  if (wantsJson(request)) {
    return withCors(NextResponse.json({ ok: true, next: "/waiting" }), corsOrigin);
  }
  return withCors(NextResponse.redirect(new URL("/waiting", request.url), 303), corsOrigin);
}
