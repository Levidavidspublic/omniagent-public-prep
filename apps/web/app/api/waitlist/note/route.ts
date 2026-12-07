import { NextResponse } from "next/server";
import { bodyFields, callerKey, sameOrigin } from "@/lib/noir/http";
import { cleanNote } from "@/lib/noir/ids";
import { noirStore } from "@/lib/noir/storeSelect";
import { currentVisitor } from "@/lib/noir/visitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOTES_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_NOTE = 280;

/** Saves the optional "what would you use it for?" answer on the visitor's own entry. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  }
  const visitor = await currentVisitor();
  if (!visitor) {
    return NextResponse.json({ ok: false, error: "visitor" }, { status: 401 });
  }
  const fields = await bodyFields(request);
  const useCase = cleanNote(fields.useCase, MAX_NOTE);
  if (useCase === null) {
    return NextResponse.json({ ok: false, error: "note" }, { status: 400 });
  }
  try {
    const store = noirStore();
    const now = Date.now();
    if (!(await store.allow(callerKey(request, "note"), NOTES_PER_WINDOW, WINDOW_MS, now))) {
      return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
    }
    const saved = await store.saveUseCase(visitor, useCase, now);
    return NextResponse.json({ ok: saved }, { status: saved ? 200 : 404 });
  } catch {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
}
