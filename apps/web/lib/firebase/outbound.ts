export const OUTBOUND_TIMEOUT_MS = 8_000;

export function outboundSignal(timeoutMs = OUTBOUND_TIMEOUT_MS): AbortSignal {
  return AbortSignal.timeout(timeoutMs);
}
