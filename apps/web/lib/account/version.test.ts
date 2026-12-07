import assert from "node:assert/strict";
import { test } from "node:test";
import { accountVersionView, parseAccountVersion } from "./version.ts";

test("parses the restricted account version", () => {
  assert.equal(parseAccountVersion("restricted"), "restricted");
});

test("parses the regular account version", () => {
  assert.equal(parseAccountVersion("regular"), "regular");
});

test("mixed-case and other non-exact labels are unset", () => {
  assert.equal(parseAccountVersion("Restricted"), "unset");
  assert.equal(parseAccountVersion("RegulaR"), "unset");
  assert.equal(parseAccountVersion(" regular "), "unset");
  assert.equal(parseAccountVersion("unknown"), "unset");
});

test("non-string versions are unset", () => {
  assert.equal(parseAccountVersion(1), "unset");
  assert.equal(parseAccountVersion(null), "unset");
  assert.equal(parseAccountVersion(["restricted"]), "unset");
});

test("each assigned account can chat and sees only its own version", () => {
  assert.deepEqual(accountVersionView("restricted"), {
    version: "restricted",
    visibleVersions: ["restricted"],
    chatAllowed: true,
  });
  assert.deepEqual(accountVersionView("regular"), {
    version: "regular",
    visibleVersions: ["regular"],
    chatAllowed: true,
  });
});

test("an unset account cannot chat and sees no versions", () => {
  assert.deepEqual(accountVersionView(undefined), {
    version: "unset",
    visibleVersions: [],
    chatAllowed: false,
  });
});
