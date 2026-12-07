import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { publicError, WifConfigError } from "./wifEnv.ts";

const here = dirname(fileURLToPath(import.meta.url));

function source(name: string): string {
  return readFileSync(join(here, name), "utf8");
}

test("publicError hides a WifConfigError message", () => {
  const error = new WifConfigError(["GCP_PROJECT_ID_LEAK_SENTINEL"]);
  const text = publicError(error);
  assert.equal(text, "request failed");
  assert.equal(text.includes("LEAK_SENTINEL"), false);
  assert.equal(text.includes("GCP_"), false);
});

test("the health failure response does not include project id or sender", () => {
  const route = source("../../app/api/firebase/health/route.ts");
  const failure = route.slice(route.lastIndexOf("catch"));
  assert.match(failure, /ok: false, error: "request failed"/);
  assert.equal(failure.includes("projectId"), false);
  assert.equal(failure.includes("sender"), false);
});

test("the deliver-link failure response does not include sender mode", () => {
  const route = source("../../app/api/firebase/deliver-link/route.ts");
  const failure = route.slice(route.lastIndexOf("catch"));
  assert.match(failure, /error: publicError\(error\)/);
  assert.equal(failure.includes("sender"), false);
  assert.equal(route.includes("resend is not configured"), false);
  assert.match(route, /error: "request failed"/);
});
