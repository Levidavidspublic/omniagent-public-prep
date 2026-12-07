import assert from "node:assert/strict";
import { test } from "node:test";
import { OUTBOUND_TIMEOUT_MS, outboundSignal } from "./outbound.ts";

test("outbound fetches use an 8 second timeout signal", () => {
  assert.equal(OUTBOUND_TIMEOUT_MS, 8_000);
  const signal = outboundSignal();
  assert.equal(signal.aborted, false);
});
