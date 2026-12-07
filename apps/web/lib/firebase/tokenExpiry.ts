export function tokenExpiresInSeconds(
  expiryDateMs: number | null | undefined,
  nowMs: number
): number {
  if (typeof expiryDateMs !== "number" || !Number.isFinite(expiryDateMs)) {
    return 60;
  }
  const seconds = Math.floor((expiryDateMs - nowMs) / 1000);
  if (seconds < 1) {
    return 1;
  }
  return seconds;
}
