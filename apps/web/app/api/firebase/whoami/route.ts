import { adminAuth, adminDb, publicError } from "@/lib/firebase/admin";
import { PREVIEW_PROJECT_ID } from "@/lib/firebase/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!token) {
    return Response.json({ ok: false, error: "missing token" }, { status: 401 });
  }
  try {
    const decoded = await adminAuth().verifyIdToken(token, true);
    const snap = await adminDb().doc(`users/${decoded.uid}`).get();
    return Response.json({
      ok: true,
      projectId: PREVIEW_PROJECT_ID,
      profile: snap.exists,
    });
  } catch (error) {
    return Response.json({ ok: false, error: publicError(error) }, { status: 401 });
  }
}
