import assert from "node:assert/strict";
import { test } from "node:test";
import { storedEmailRejected } from "./finishSignIn.ts";

test("a rejected stored email asks for that address again", () => {
  const next = storedEmailRejected("person@example.com");
  assert.equal(next.needsEmail, true);
  assert.equal(next.email, "person@example.com");
  assert.equal(next.status.includes("rejected"), true);
});
