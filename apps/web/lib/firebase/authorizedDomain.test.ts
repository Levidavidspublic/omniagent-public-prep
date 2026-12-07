import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const route = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../app/api/firebase/authorized-domain/route.ts"),
  "utf8"
);

function fn(name: string): string {
  const start = route.indexOf(`export async function ${name}`);
  assert.notEqual(start, -1, `${name} is missing`);
  const next = route.indexOf("export async function", start + 10);
  return route.slice(start, next === -1 ? undefined : next);
}

test("GET does not write domains or return missing env names", () => {
  const get = fn("GET");
  assert.equal(get.includes("writeDomains"), false);
  assert.equal(get.includes("missing"), false);
  assert.equal(get.includes("publicError"), false);
  assert.match(get, /listed: current.includes\(host\)/);
});

test("POST may write, and failures omit missing env names", () => {
  const post = fn("POST");
  assert.match(post, /writeDomains/);
  assert.equal(post.includes("missing"), false);
  assert.equal(post.includes("publicError"), false);
  assert.match(route, /error: "request failed"/);
  assert.equal(route.includes("WifConfigError"), false);
});
