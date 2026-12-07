export function windowDecision(
  timestamps: number[],
  now: number,
  limit: number,
  windowMs: number
): { allow: boolean; kept: number[] } {
  const kept = timestamps.filter((at) => Number.isFinite(at) && now - at < windowMs);
  return { allow: kept.length < limit, kept };
}

export async function allowSharedSends(
  keys: string[],
  limit: number,
  windowMs: number,
  now: number
): Promise<boolean> {
  const { adminDb } = await import("@/lib/firebase/admin");
  const db = adminDb();
  const refs = keys.map((key) => db.collection("rateLimits").doc(key));
  return db.runTransaction(async (tx) => {
    const snaps = [];
    for (const ref of refs) {
      snaps.push(await tx.get(ref));
    }
    const decisions = snaps.map((snap) => {
      const raw = snap.data()?.hits;
      const hits = Array.isArray(raw) ? raw.map(Number) : [];
      return windowDecision(hits, now, limit, windowMs);
    });
    if (decisions.some((decision) => !decision.allow)) {
      return false;
    }
    for (let i = 0; i < refs.length; i += 1) {
      tx.set(refs[i], { hits: [...decisions[i].kept, now] });
    }
    return true;
  });
}
