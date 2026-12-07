import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { handlePaddle, parsePaddleEvent, verifyPaddleSignature } from "./paddle-webhook.ts";

const raw = Buffer.from(
  JSON.stringify({
    event_id: "evt_01hv8wpv7nkct05j2zxxvpz6dm",
    event_type: "transaction.completed",
    occurred_at: "2024-04-15T07:20:50Z",
    data: {},
  })
);
const ts = "1700000000",
  secret = "fixture-only";
const sig = createHmac("sha256", secret).update(`${ts}:`).update(raw).digest("hex");
const request = (body: Uint8Array = raw, signature = sig) =>
  new Request("http://localhost", {
    method: "POST",
    headers: { "paddle-signature": `ts=${ts};h1=${signature}` },
    body: new Uint8Array(body),
  });
const deps = {
  secret,
  nowMs: () => 1700000000000,
  recordOnce: async (_id: string): Promise<"recorded" | "duplicate"> => "recorded",
};
test("signature authenticates exact bytes and freshness", () => {
  assert.equal(verifyPaddleSignature(raw, `ts=${ts};h1=${sig}`, secret, 1700000000000), true);
  assert.equal(
    verifyPaddleSignature(
      Buffer.concat([raw, Buffer.from(" ")]),
      `ts=${ts};h1=${sig}`,
      secret,
      1700000000000
    ),
    false
  );
  assert.equal(verifyPaddleSignature(raw, `ts=${ts};h1=${sig}`, secret, 1700000006000), false);
  assert.equal(
    verifyPaddleSignature(raw, `ts=${ts};ts=${ts};h1=${sig}`, secret, 1700000000000),
    false
  );
});
test("disabled before accessing request or dependencies", async () => {
  const poison = new Proxy({} as Request, {
    get() {
      throw Error("read");
    },
  });
  assert.equal((await handlePaddle(poison, false)).status, 404);
  assert.equal((await handlePaddle(poison, "true")).status, 404);
  assert.equal((await handlePaddle(poison)).status, 404);
});
test("authenticated event recorded once and duplicate acknowledged", async () => {
  const seen = new Set<string>();
  const store = {
    ...deps,
    recordOnce: async (id: string): Promise<"recorded" | "duplicate"> => {
      if (seen.has(id)) {
        return "duplicate";
      }
      seen.add(id);
      return "recorded";
    },
  };
  assert.equal((await handlePaddle(request(), true, store)).status, 200);
  assert.equal((await handlePaddle(request(), true, store)).status, 200);
  assert.equal(seen.size, 1);
});
test("rejects invalid, oversized, unsupported and store failures", async () => {
  assert.equal(parsePaddleEvent(Buffer.from("{}")), null);
  assert.equal((await handlePaddle(request(raw, "0".repeat(64)), true, deps)).status, 401);
  assert.equal(
    (await handlePaddle(request(Buffer.alloc(1024 * 1024 + 1)), true, deps)).status,
    413
  );
  const unsupported = Buffer.from(
    raw.toString().replace("transaction.completed", "transaction.created")
  );
  const signed = createHmac("sha256", secret).update(`${ts}:`).update(unsupported).digest("hex");
  assert.equal((await handlePaddle(request(unsupported, signed), true, deps)).status, 400);
  const failed = await handlePaddle(request(), true, {
    ...deps,
    recordOnce: async () => {
      throw Error("private");
    },
  });
  assert.equal(failed.status, 503);
  assert.equal(await failed.text(), "");
});
