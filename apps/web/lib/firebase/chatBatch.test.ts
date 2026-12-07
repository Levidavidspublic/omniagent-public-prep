import assert from "node:assert/strict";
import { test } from "node:test";
import { chatWritePlan } from "./chatBatch.ts";

test("a new chat and an existing chat each plan three writes", () => {
  assert.deepEqual(chatWritePlan(false), ["set-conversation", "set-user", "set-assistant"]);
  assert.deepEqual(chatWritePlan(true), ["update-conversation", "set-user", "set-assistant"]);
});
