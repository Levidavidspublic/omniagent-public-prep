import { createHmac, timingSafeEqual } from "node:crypto";

// Offline draft only. No runtime activation or credential wiring is provided.
export function verifyPaddleSignature(
  raw: Uint8Array,
  header: string,
  secret: string,
  nowMs: number
): boolean {
  if (!secret || !Number.isFinite(nowMs) || header.length > 4096) {
    return false;
  }
  const fields = header.split(";").map((x) => x.trim().split("="));
  const timestamps = fields.filter((x) => x[0] === "ts");
  if (
    timestamps.length !== 1 ||
    timestamps[0].length !== 2 ||
    !/^\d{1,12}$/.test(timestamps[0][1])
  ) {
    return false;
  }
  const ts = timestamps[0][1];
  if (Math.abs(nowMs / 1000 - Number(ts)) > 5) {
    return false;
  }
  const expected = createHmac("sha256", secret).update(`${ts}:`).update(raw).digest();
  return fields.some(([key, value, extra]) => {
    if (key !== "h1" || extra !== undefined || !value || !/^[a-f0-9]{64}$/i.test(value)) {
      return false;
    }
    return timingSafeEqual(expected, Buffer.from(value, "hex"));
  });
}
export function parsePaddleEvent(raw: Uint8Array): { eventId: string } | null {
  try {
    const v: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw));
    if (!v || typeof v !== "object" || Array.isArray(v)) {
      return null;
    }
    const e = v as Record<string, unknown>;
    if (
      typeof e.event_id !== "string" ||
      !/^evt_[a-z0-9]{26}$/.test(e.event_id) ||
      e.event_type !== "transaction.completed" ||
      typeof e.occurred_at !== "string" ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(e.occurred_at) ||
      !Number.isFinite(Date.parse(e.occurred_at)) ||
      !e.data ||
      typeof e.data !== "object" ||
      Array.isArray(e.data)
    ) {
      return null;
    }
    return { eventId: e.event_id };
  } catch {
    return null;
  }
}
const MAX_BODY_BYTES = 1024 * 1024;
type Dependencies = {
  secret: string;
  nowMs: () => number;
  recordOnce: (eventId: string) => Promise<"recorded" | "duplicate">;
};

// This factory is not connected to a deployed route or environment variable.
export async function handlePaddle(
  request: Request,
  enabled: unknown = false,
  deps?: Dependencies
): Promise<Response> {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (enabled !== true) {
    return reply(404);
  }
  if (
    !deps ||
    typeof deps.secret !== "string" ||
    !deps.secret ||
    typeof deps.nowMs !== "function" ||
    typeof deps.recordOnce !== "function"
  ) {
    return reply(503);
  }
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES)) {
    return reply(413);
  }
  const reader = request.body?.getReader();
  if (!reader) {
    return reply(400);
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) {
        break;
      }
      size += part.value.byteLength;
      if (size > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => undefined);
        return reply(413);
      }
      chunks.push(part.value);
    }
  } catch {
    return reply(400);
  }
  const raw = Buffer.concat(chunks, size);
  try {
    if (
      !verifyPaddleSignature(
        raw,
        request.headers.get("paddle-signature") ?? "",
        deps.secret,
        deps.nowMs()
      )
    ) {
      return reply(401);
    }
    const event = parsePaddleEvent(raw);
    if (!event) {
      return reply(400);
    }
    const result = await deps.recordOnce(event.eventId);
    if (result !== "recorded" && result !== "duplicate") {
      return reply(503);
    }
    return reply(200);
  } catch {
    return reply(503);
  }
}
