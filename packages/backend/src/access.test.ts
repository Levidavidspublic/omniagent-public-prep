import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import {
  assertCanListActive,
  assertCanReadUser,
  assertCanRemove,
  assertCanSetUserType,
  assertCanUpdateProfile,
  deletionMessage,
  emailBucket,
  isEmailAddress,
  normalizeOtp,
  optionalFullName,
  profileFromRow,
} from "./access";
import type { ProfilesRow } from "./database.types";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const alice = { id: "alice", role: "user" as const };
const admin = { id: "admin", role: "admin" as const };
const bobId = "bob";

describe("ownership", () => {
  test("a user cannot read another profile or the active list", () => {
    expect(assertCanReadUser(alice, bobId)).toBe("forbidden");
    expect(assertCanListActive(alice)).toBe("forbidden");
    expect(assertCanReadUser(alice, alice.id)).toBe("ok");
  });

  test("an anonymous caller cannot read a user", () => {
    expect(assertCanReadUser(null, bobId)).toBe("not_authenticated");
    expect(assertCanListActive(null)).toBe("not_authenticated");
  });

  test("a user cannot delete another user, and an admin can", () => {
    expect(assertCanRemove(alice, bobId)).toBe("forbidden");
    expect(assertCanReadUser(admin, bobId)).toBe("ok");
    expect(assertCanRemove(admin, bobId)).toBe("ok");
  });

  test("profile edits stay on the owner and cannot grant paid", () => {
    expect(assertCanUpdateProfile(alice, bobId, "Bob")).toEqual({
      ok: false,
      error: "forbidden",
    });
    expect(assertCanUpdateProfile(null, alice.id, "Ada")).toEqual({
      ok: false,
      error: "not_authenticated",
    });
    expect(assertCanUpdateProfile(alice, alice.id, "  ")).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(assertCanUpdateProfile(alice, alice.id, "Ada")).toEqual({
      ok: true,
      fullName: "Ada",
    });
    expect(assertCanSetUserType(alice)).toBe("forbidden");
    expect(assertCanSetUserType(null)).toBe("not_authenticated");
  });

  test("a bad token is not an actor, so it cannot delete anyone", () => {
    expect(assertCanRemove(null, bobId)).toBe("not_authenticated");
    expect(deletionMessage(false)).toBe("החשבון נמחק");
    expect(deletionMessage(true)).toBe("החשבון כבר נמחק");
  });
});

describe("validation", () => {
  test("email, code and name are checked before they are stored", () => {
    expect(isEmailAddress("ada@example.com")).toBe(true);
    expect(isEmailAddress("nope")).toBe(false);
    expect(normalizeOtp(" 123456 ")).toBe("123456");
    expect(normalizeOtp("12")).toBeNull();
    expect(normalizeOtp("1234567")).toBeNull();
    expect(optionalFullName(undefined)).toBeNull();
    expect(optionalFullName("  ")).toBeNull();
    expect(optionalFullName("x".repeat(81))).toBe("invalid");
  });

  test("rate-limit buckets do not contain the email", () => {
    const bucket = emailBucket("otp-send", "Ada@Example.com");
    expect(bucket.startsWith("otp-send:")).toBe(true);
    expect(bucket.toLowerCase()).not.toContain("ada");
    expect(emailBucket("otp-send", "ada@example.com")).toBe(bucket);
  });
});

describe("generated types", () => {
  test("every migrated column is named in the generated types", () => {
    const migrations = join(root, "migrations");
    const types = readFileSync(join(root, "packages/backend/src/database.types.ts"), "utf8");
    const sql = readdirSync(migrations)
      .filter((name) => name.endsWith(".sql"))
      .map((name) => readFileSync(join(migrations, name), "utf8"))
      .join("\n");
    const tables = sql.matchAll(/CREATE TABLE public\.(\w+) \(([^;]+)\)/g);
    for (const match of tables) {
      const table = match[1];
      expect(types).toContain(table);
      const columns = match[2]
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => /^[a-z_]+ /.test(line))
        .map((line) => line.split(" ")[0]);
      for (const column of columns) {
        expect(types).toContain(column);
      }
    }
  });

  test("a profile row maps without adding paid or admin", () => {
    const row: ProfilesRow = {
      id: "alice",
      email: "alice@example.com",
      email_verified: true,
      full_name: "Alice",
      role: "user",
      user_type: "free",
      is_active: true,
      created_at: "2026-12-02T00:00:00.000Z",
      updated_at: "2026-12-02T00:00:00.000Z",
    };
    expect(profileFromRow(row).userType).toBe("free");
    expect(profileFromRow(row).role).toBe("user");
  });

  test("Whop billing tables are private and event processing is atomic", () => {
    const sql = readFileSync(join(root, "migrations/20261204000000_whop_billing.sql"), "utf8");
    for (const table of ["whop_webhook_events", "billing_entitlements"]) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
      expect(sql).toContain(`ALTER TABLE public.${table} FORCE ROW LEVEL SECURITY`);
    }
    expect(sql).toContain("ON CONFLICT DO NOTHING");
    expect(sql).toContain("IF NOT FOUND THEN RETURN false");
    expect(sql).not.toMatch(/CREATE POLICY/);
    expect(sql).toContain("TO project_admin");
    expect(sql).toContain("PRIMARY KEY (user_id, plan_id)");
    expect(sql).toContain("billing_entitlements.event_at < EXCLUDED.event_at");
  });

  test("saved conversations cascade when their auth owner is deleted", () => {
    const sql = readFileSync(
      join(root, "migrations/20261204130000_insforge_conversations_delete_cascade.sql"),
      "utf8"
    );
    expect(sql).toContain("DROP CONSTRAINT IF EXISTS insforge_conversations_owner_id_fkey");
    expect(sql).toContain("REFERENCES auth.users (id) ON DELETE CASCADE");
  });
});
