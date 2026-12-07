import { outboundSignal } from "@/lib/firebase/outbound";
import { magicLinkSender, PREVIEW_PROJECT_ID } from "@/lib/firebase/paths";
import { previewAccessToken } from "@/lib/firebase/wif";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const sender = magicLinkSender({
    resendKeySet: Boolean(process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY),
    resendFromSet: Boolean(process.env.RESEND_FROM_EMAIL),
  });
  try {
    const token = await previewAccessToken();
    const listed = await fetch(
      `https://identitytoolkit.googleapis.com/v1/projects/${PREVIEW_PROJECT_ID}/accounts:batchGet?maxResults=1`,
      { headers: { Authorization: `Bearer ${token}` }, signal: outboundSignal() }
    );
    if (!listed.ok) {
      throw new Error(`auth list failed: ${listed.status}`);
    }
    const payload = (await listed.json()) as { users?: unknown[] };
    return Response.json({
      ok: true,
      projectId: PREVIEW_PROJECT_ID,
      listed: Array.isArray(payload.users) ? payload.users.length : 0,
      sender,
    });
  } catch {
    return Response.json({ ok: false, error: "request failed" }, { status: 503 });
  }
}
