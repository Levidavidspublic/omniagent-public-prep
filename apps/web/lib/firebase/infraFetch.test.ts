import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchFailed, readJsonOrError } from "./infraFetch.ts";

test("a non-OK response becomes the fixed error", async () => {
  const body = await readJsonOrError(new Response("no", { status: 503 }));
  assert.equal(body.error, "request failed");
});

test("invalid JSON becomes the fixed error", async () => {
  const body = await readJsonOrError(new Response("not-json", { status: 200 }));
  assert.equal(body.error, "request failed");
});

test("a thrown fetch uses the same fixed error", () => {
  assert.equal(fetchFailed().error, "request failed");
});
