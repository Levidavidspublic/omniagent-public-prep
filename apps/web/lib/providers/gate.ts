export function checkProvider(
  selected: { modelId: string; providerId: string },
  connected: ReadonlySet<string>
): { ok: true; providerId: string } | { ok: false; reason: "not_connected"; providerId: string } {
  const { providerId } = selected;

  if (providerId.trim() === "") {
    return { ok: false, reason: "not_connected", providerId: "" };
  }

  if (connected.has(providerId)) {
    return { ok: true, providerId };
  }

  return { ok: false, reason: "not_connected", providerId };
}
