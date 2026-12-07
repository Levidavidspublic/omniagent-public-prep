import { isEmailAddress } from "@/lib/firebase/paths";
import { planMagicLink } from "@/lib/firebase/signInApi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  let body: { email?: unknown; origin?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; origin?: unknown };
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const origin = typeof body.origin === "string" ? body.origin : "";
  const plan = planMagicLink({
    email,
    origin,
    emailOk: isEmailAddress(email),
    resendKeySet: Boolean(process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY),
    resendFromSet: Boolean(process.env.RESEND_FROM_EMAIL),
  });
  if (!plan.ok) {
    return Response.json({ ok: false, error: plan.error }, { status: plan.status });
  }
  return Response.json({ ok: true, sender: plan.sender, continueUrl: plan.continueUrl });
}
