import { adminAuth, adminDb, publicError } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!token) {
    return Response.json({ ok: false, error: "missing token" }, { status: 401 });
  }
  try {
    const decoded = await adminAuth().verifyIdToken(token, true);
    await adminDb().recursiveDelete(adminDb().doc(`users/${decoded.uid}`));
    await adminAuth().deleteUser(decoded.uid);
    return Response.json({ ok: true, deleted: true });
  } catch (error) {
    return Response.json({ ok: false, error: publicError(error) }, { status: 400 });
  }
}
