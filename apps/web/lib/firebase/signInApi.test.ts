import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  authorizedDomainNote,
  domainListAfter,
  planMagicLink,
  previewHostFrom,
  previewHostIsListed,
} from "./signInApi.ts";
import { missingWifNames } from "./wifEnv.ts";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const previewOrigin = "https://omniagent-ph0lr7ixw-amit-levins-projects.vercel.app";

test("the failing preview host is an allowed preview host", () => {
  assert.equal(previewHostIsListed(), true);
  assert.equal(
    previewHostFrom(
      "http://localhost:3000/api/firebase/authorized-domain",
      "omniagent-ph0lr7ixw-amit-levins-projects.vercel.app"
    ),
    "omniagent-ph0lr7ixw-amit-levins-projects.vercel.app"
  );
});

test("a new preview host is appended once", () => {
  assert.equal(domainListAfter("evil.example", ["localhost"]), null);
  assert.deepEqual(domainListAfter("localhost", ["localhost"]), ["localhost"]);
  const host = "omniagent-ph0lr7ixw-amit-levins-projects.vercel.app";
  assert.deepEqual(domainListAfter(host, ["localhost"]), ["localhost", host]);
});

test("the email-link plan stays on Firebase when Resend is incomplete", () => {
  const plan = planMagicLink({
    email: "ada@example.com",
    origin: previewOrigin,
    resendKeySet: false,
    resendFromSet: false,
    emailOk: true,
  });
  assert.equal(plan.ok, true);
  if (!plan.ok) {
    return;
  }
  assert.equal(plan.sender, "firebase");
  assert.equal(plan.continueUrl, `${previewOrigin}/firebase/finish`);
  const refused = planMagicLink({
    email: "ada@example.com",
    origin: "https://evil.example",
    resendKeySet: true,
    resendFromSet: true,
    emailOk: true,
  });
  assert.deepEqual(refused, { ok: false, status: 400, error: "bad origin" });
});

test("a non-JSON authorized-domain failure names the status, and missing env names stay visible", () => {
  assert.equal(authorizedDomainNote(500, null), "Authorized domain request failed (500).");
  assert.equal(
    authorizedDomainNote(503, {
      ok: false,
      missing: ["GCP_PROJECT_ID", "GCP_SERVICE_ACCOUNT_EMAIL"],
    }),
    "Authorized domain missing env: GCP_PROJECT_ID, GCP_SERVICE_ACCOUNT_EMAIL"
  );
  assert.deepEqual(missingWifNames({}), [
    "GCP_PROJECT_ID",
    "GCP_PROJECT_NUMBER",
    "GCP_WORKLOAD_IDENTITY_POOL_ID",
    "GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID",
    "GCP_SERVICE_ACCOUNT_EMAIL",
  ]);
});

test("the sign-in routes do not load the admin SDK", () => {
  for (const file of [
    "apps/web/app/api/firebase/authorized-domain/route.ts",
    "apps/web/app/api/firebase/magic-link/route.ts",
  ]) {
    const source = readFileSync(join(repoRoot, file), "utf8");
    assert.equal(source.includes("firebase-admin"), false, file);
    assert.equal(source.includes("@/lib/firebase/admin"), false, file);
  }
});
