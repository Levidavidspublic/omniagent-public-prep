import assert from "node:assert/strict";
import { test } from "node:test";
import { checkProvider } from "./gate.ts";

const selected = { modelId: "model-a", providerId: "provider-a" };

test("accepts the selected provider when it is connected", () => {
  assert.deepEqual(checkProvider(selected, new Set(["provider-b", "provider-a"])), {
    ok: true,
    providerId: "provider-a",
  });
});

test("reports the selected provider as missing when there is no exact match", () => {
  const connected = new Set(["Provider-a", " provider-a ", "provider-b"]);
  assert.deepEqual(checkProvider(selected, connected), {
    ok: false,
    reason: "not_connected",
    providerId: "provider-a",
  });

  const paddedSelection = { ...selected, providerId: " provider-a " };
  assert.deepEqual(checkProvider(paddedSelection, new Set(["provider-a"])), {
    ok: false,
    reason: "not_connected",
    providerId: " provider-a ",
  });
});

test("reports the selected provider as missing when no providers are connected", () => {
  assert.deepEqual(checkProvider(selected, new Set()), {
    ok: false,
    reason: "not_connected",
    providerId: "provider-a",
  });
});

test("reports empty and whitespace-only provider IDs as not connected", () => {
  const connected = new Set(["", " \t\n", "provider-a"]);

  for (const providerId of ["", " \t\n"]) {
    assert.deepEqual(checkProvider({ ...selected, providerId }, connected), {
      ok: false,
      reason: "not_connected",
      providerId: "",
    });
  }
});

test("both results expose only the keys defined by the gate", () => {
  const accepted = checkProvider(selected, new Set(["provider-a"]));
  const rejected = checkProvider(selected, new Set(["provider-b"]));

  assert.deepEqual(Object.keys(accepted).sort(), ["ok", "providerId"]);
  assert.deepEqual(Object.keys(rejected).sort(), ["ok", "providerId", "reason"]);
});
