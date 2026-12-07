import { createHash } from "node:crypto";
import { adminAuth, publicError } from "@/lib/firebase/admin";
import { outboundSignal } from "@/lib/firebase/outbound";
import { isEmailAddress, magicLinkContinueUrl, magicLinkSender } from "@/lib/firebase/paths";
import { allowSharedSends } from "@/lib/firebase/sendLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SEND_WINDOW_MS = 10 * 60 * 1000;
const SEND_LIMIT = 3;

function clientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim() ?? "";
  if (real) {
    return real;
  }
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
}

function limitKey(prefix: string, value: string): string {
  return `${prefix}:${createHash("sha256").update(value).digest("hex").slice(0, 16)}`;
}

async function tooManySends(email: string, request: Request): Promise<boolean> {
  const ip = clientIp(request) || "unknown";
  const allowed = await allowSharedSends(
    [limitKey("e", email), limitKey("i", ip)],
    SEND_LIMIT,
    SEND_WINDOW_MS,
    Date.now()
  );
  return !allowed;
}

async function sendResend(to: string, link: string): Promise<void> {
  const key = process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY || "";
  const from = process.env.RESEND_FROM_EMAIL || "";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    signal: outboundSignal(),
    body: JSON.stringify({
      from,
      to,
      subject: "Your OmniAgent sign-in link",
      text: `Sign in to OmniAgent preview:\n${link}\n\nIf you did not ask for this, ignore this email.`,
    }),
  });
  if (!res.ok) {
    throw new Error(`resend status ${res.status}`);
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: { email?: unknown; origin?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; origin?: unknown };
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const origin = typeof body.origin === "string" ? body.origin : "";
  if (!isEmailAddress(email)) {
    return Response.json({ ok: false, error: "bad email" }, { status: 400 });
  }
  const continueUrl = magicLinkContinueUrl(origin);
  if (!continueUrl) {
    return Response.json({ ok: false, error: "bad origin" }, { status: 400 });
  }
  const sender = magicLinkSender({
    resendKeySet: Boolean(process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY),
    resendFromSet: Boolean(process.env.RESEND_FROM_EMAIL),
  });
  if (sender !== "resend") {
    return Response.json({ ok: false, error: "request failed" }, { status: 502 });
  }
  try {
    if (await tooManySends(email, request)) {
      return Response.json({ ok: false, error: "slow down" }, { status: 429 });
    }
  } catch {
    return Response.json({ ok: false, error: "request failed" }, { status: 502 });
  }
  try {
    const link = await adminAuth().generateSignInWithEmailLink(email, {
      url: continueUrl,
      handleCodeInApp: true,
    });
    await sendResend(email, link);
    return Response.json({ ok: true, sender });
  } catch (error) {
    return Response.json({ ok: false, error: publicError(error) }, { status: 502 });
  }
}
