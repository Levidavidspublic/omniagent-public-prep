import assert from "node:assert/strict";
import { test } from "node:test";
import { showSignInReopen } from "./signInReopen.ts";

test("the reopen control is shown only when the modal is closed", () => {
  assert.equal(showSignInReopen(true), false);
  assert.equal(showSignInReopen(false), true);
});
