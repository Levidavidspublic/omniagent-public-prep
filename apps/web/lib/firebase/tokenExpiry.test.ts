import assert from "node:assert/strict";
import { test } from "node:test";
import { tokenExpiresInSeconds } from "./tokenExpiry.ts";

test("remaining life comes from the credential expiry", () => {
  assert.equal(tokenExpiresInSeconds(1_700_000_000_000, 1_700_000_000_000 - 125_000), 125);
});

test("a missing expiry uses the short fallback", () => {
  assert.equal(tokenExpiresInSeconds(undefined, 0), 60);
  assert.equal(tokenExpiresInSeconds(Number.NaN, 0), 60);
});

test("an already expired credential reports one second", () => {
  assert.equal(tokenExpiresInSeconds(1_000, 5_000), 1);
});
