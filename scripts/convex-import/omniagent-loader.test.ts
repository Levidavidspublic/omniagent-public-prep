import { afterEach, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main, planLoad, readExport, renderChunks, sqlText, writeLoad } from "./omniagent-loader";

const scratch: string[] = [];
const secretMarker = "synthetic-secret-marker-do-not-load";
const day = 1_790_000_000_000;

async function tempDir(prefix: string) {
  const dir = await mkdtemp(join(tmpdir(), prefix));
  scratch.push(dir);
  return dir;
}

function user(id: string, fields: Record<string, unknown>) {
  return { _id: id, _creationTime: day, role: "user", isActive: true, createdAt: day, updatedAt: day + 1000, ...fields };
}

async function writeTable(root: string, name: string, docs: object[]) {
  await mkdir(join(root, name), { recursive: true });
  await writeFile(join(root, name, "documents.jsonl"), docs.map((doc) => JSON.stringify(doc)).join("\n") + "\n");
}

async function syntheticExport(extra?: (root: string) => Promise<void>) {
  const root = await tempDir("omni-export-");
  await writeTable(root, "_tables", [
    { name: "users", id: 10001 },
    { name: "authAccounts", id: 10002 },
    { name: "authSessions", id: 10003 },
  ]);
  await writeTable(root, "users", [
    user("u1", { email: "Ada@Example.test", emailVerified: true, fullName: "  Ada  " }),
    user("u2", { email: "bea@example.test", emailVerified: true, fullName: "Bea O'Brien \\ test" }),
    user("u3", { email: "cleo@example.test", emailVerified: false, fullName: "Cleo" }),
    user("u4", { email: "dan@example.test", emailVerified: true }),
    user("u5", { email: "eve@example.test", emailVerified: true, fullName: "Eve" }),
    user("u6", { email: "EVE@example.test", emailVerified: true, fullName: "Eve 2" }),
    user("u7", { email: "fay@example.test", emailVerified: true, fullName: "Fay", isActive: false }),
    user("u8", { email: "gus@example.test", emailVerified: true, fullName: "g".repeat(81) }),
    user("u9", { emailVerified: true, fullName: "No Email" }),
  ]);
  await writeTable(root, "authAccounts", [
    { _id: "a1", _creationTime: day, provider: "password", secret: secretMarker, userId: "u1" },
  ]);
  await writeTable(root, "authSessions", [
    { _id: "s1", _creationTime: day, userId: "u1", expirationTime: day },
    { _id: "s2", _creationTime: day, userId: "u2", expirationTime: day },
  ]);
  await writeTable(root, "_storage", []);
  await extra?.(root);
  return root;
}

afterEach(async () => {
  await Promise.all(scratch.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("omniagent loader", () => {
  test("maps verified, named, unique users to insforge_profiles and counts the rest", async () => {
    const plan = planLoad(await readExport(await syntheticExport()));
    expect(plan.source).toEqual({ authAccounts: 1, authSessions: 2, users: 9 });
    expect(plan.profiles.map((row) => [row.legacyId, row.emailLower, row.displayName, row.deletedAtMs])).toEqual([
      ["u1", "ada@example.test", "Ada", null],
      ["u2", "bea@example.test", "Bea O'Brien \\ test", null],
      ["u7", "fay@example.test", "Fay", day + 1000],
    ]);
    expect(plan.rejected).toEqual({
      email_unverified: 1,
      display_name_missing: 1,
      duplicate_email: 2,
      display_name_too_long: 1,
      email_missing: 1,
    });
    expect(plan.skipped).toEqual({ authAccounts: 1, authSessions: 2 });
    const mapped = plan.profiles.length + Object.values(plan.rejected).reduce((a, b) => a + b, 0);
    expect(mapped).toBe(plan.source.users);
  });

  test("writes chunks, counts.sql and report.json, and never copies auth table contents", async () => {
    const plan = planLoad(await readExport(await syntheticExport()));
    const out = join(await tempDir("omni-out-"), "load");
    const { report } = await writeLoad(plan, out);
    expect((await readdir(out)).sort()).toEqual(["counts.sql", "load-00001.sql", "report.json"]);
    expect(report.mapped.insforge_profiles).toBe(3);
    const sql = await readFile(join(out, "load-00001.sql"), "utf8");
    expect(sql).toContain("INSERT INTO public.insforge_profiles (owner_id, display_name, created_at, deleted_at)");
    expect(sql).toContain("u.email_verified IS TRUE");
    expect(sql).toContain("ON CONFLICT (owner_id) DO NOTHING;");
    expect(sql).toContain(sqlText("Bea O'Brien \\ test"));
    for (const file of await readdir(out)) expect(await readFile(join(out, file), "utf8")).not.toContain(secretMarker);
  });

  test("escapes quotes and backslashes in SQL literals", () => {
    expect(sqlText("O'Brien \\ x")).toBe("E'O\\'Brien \\\\ x'");
  });

  test("splits chunks under the byte limit", () => {
    const rows = Array.from({ length: 50 }, (_, i) => ({
      legacyId: `id${i}`,
      emailLower: `user${i}@example.test`,
      displayName: `User ${i}`,
      createdAtMs: day,
      deletedAtMs: null,
    }));
    const chunks = renderChunks(rows, 2_000);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.reduce((sum, chunk) => sum + chunk.rows, 0)).toBe(50);
    for (const chunk of chunks) expect(Buffer.byteLength(chunk.sql)).toBeLessThanOrEqual(2_000);
  });

  test("rejects a row that cannot fit in one chunk", () => {
    const row = { legacyId: "big", emailLower: `${"a".repeat(3_000)}@example.test`, displayName: "A", createdAtMs: day, deletedAtMs: null };
    expect(() => renderChunks([row], 2_000)).toThrow("User big does not fit in one 2000-byte chunk.");
  });

  test("fails closed on a table that is not in the Convex schema", async () => {
    const root = await syntheticExport((dir) => writeTable(dir, "conversations", [{ _id: "c1", _creationTime: day }]));
    await expect(readExport(root)).rejects.toThrow("Tables not in packages/backend/convex/schema.ts: conversations");
  });

  test("rejects a folder that is not a Convex export", async () => {
    await expect(readExport(await tempDir("omni-empty-"))).rejects.toThrow("_tables/documents.jsonl is missing");
  });

  test("counts component rows as skipped", async () => {
    const root = await syntheticExport(async (dir) => {
      await writeTable(join(dir, "_components", "agent"), "_tables", [{ name: "threads", id: 1 }]);
      await writeTable(join(dir, "_components", "agent"), "threads", [{ _id: "t1", _creationTime: day }]);
    });
    expect(planLoad(await readExport(root)).skipped["_components/agent"]).toBe(1);
  });

  test("refuses an output folder inside the repository or one that is not empty", async () => {
    const plan = planLoad(await readExport(await syntheticExport()));
    await expect(writeLoad(plan, join(import.meta.dir, "_out-test"))).rejects.toThrow("outside the repository");
    const full = await tempDir("omni-full-");
    await writeFile(join(full, "keep.txt"), "x");
    await expect(writeLoad(plan, full)).rejects.toThrow("must be empty or new");
  });

  test("CLI requires --export and --out", async () => {
    await expect(main([])).rejects.toThrow("Usage:");
  });
});
