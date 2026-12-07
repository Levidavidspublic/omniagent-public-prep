import { execFile } from "node:child_process";
import { chmod, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseArgs, promisify } from "node:util";

export const USERS_TABLE = "users";
export const AUTH_TABLES = [
  "authAccounts",
  "authSessions",
  "authRefreshTokens",
  "authVerificationCodes",
  "authVerifiers",
  "authRateLimits",
] as const;
export const MAX_CHUNK_BYTES = 150_000;

const knownTables = new Set<string>([USERS_TABLE, ...AUTH_TABLES]);
const tableName = /^[A-Za-z_][A-Za-z0-9_]*$/;
const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const run = promisify(execFile);

type JsonObject = Record<string, unknown>;

export type RejectReason =
  | "invalid_document"
  | "email_missing"
  | "email_unverified"
  | "duplicate_email"
  | "display_name_missing"
  | "display_name_too_long"
  | "invalid_text"
  | "invalid_timestamp";

export type ProfileRow = {
  legacyId: string;
  emailLower: string;
  displayName: string;
  createdAtMs: number;
  deletedAtMs: number | null;
};

export type ConvexExport = {
  rows: Record<string, number>;
  users: JsonObject[];
  skippedComponents: Record<string, number>;
  storageFiles: number;
};

export type LoadPlan = {
  source: Record<string, number>;
  profiles: ProfileRow[];
  rejected: Record<string, number>;
  skipped: Record<string, number>;
};

class LoaderError extends Error {}

async function exists(path: string) {
  return lstat(path).then(
    () => true,
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return false;
      throw error;
    }
  );
}

async function countLines(file: string) {
  const text = await readFile(file, "utf8");
  return text.split("\n").filter((line) => line.trim() !== "").length;
}

async function readDocuments(file: string): Promise<JsonObject[]> {
  const text = await readFile(file, "utf8");
  const out: JsonObject[] = [];
  for (const [index, line] of text.split("\n").entries()) {
    if (line.trim() === "") continue;
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      throw new LoaderError(`${file}: line ${index + 1} is not JSON`);
    }
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new LoaderError(`${file}: line ${index + 1} is not an object`);
    out.push(value as JsonObject);
  }
  return out;
}

async function namespaceTables(root: string) {
  const tables: string[] = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    if (!tableName.test(entry.name)) throw new LoaderError(`Unexpected export folder: ${entry.name}`);
    if (await exists(join(root, entry.name, "documents.jsonl"))) tables.push(entry.name);
  }
  return tables.sort();
}

export async function readExportDirectory(root: string): Promise<ConvexExport> {
  if (!(await exists(join(root, "_tables", "documents.jsonl"))))
    throw new LoaderError("Not a Convex export: _tables/documents.jsonl is missing.");
  const tables = await namespaceTables(root);
  const unknown = tables.filter((name) => !knownTables.has(name));
  if (unknown.length)
    throw new LoaderError(`Tables not in packages/backend/convex/schema.ts: ${unknown.join(", ")}`);
  const rows: Record<string, number> = {};
  let users: JsonObject[] = [];
  for (const name of tables) {
    const file = join(root, name, "documents.jsonl");
    if (name === USERS_TABLE) {
      users = await readDocuments(file);
      rows[name] = users.length;
    } else {
      rows[name] = await countLines(file);
    }
  }
  const skippedComponents: Record<string, number> = {};
  const components = join(root, "_components");
  if (await exists(components)) {
    for (const entry of await readdir(components, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      let total = 0;
      for (const table of await namespaceTables(join(components, entry.name)))
        total += await countLines(join(components, entry.name, table, "documents.jsonl"));
      skippedComponents[entry.name] = total;
    }
  }
  const storage = join(root, "_storage", "documents.jsonl");
  const storageFiles = (await exists(storage)) ? await countLines(storage) : 0;
  return { rows, users, skippedComponents, storageFiles };
}

export async function readExport(source: string): Promise<ConvexExport> {
  const info = await lstat(source);
  if (info.isDirectory()) return readExportDirectory(source);
  if (!info.isFile() || !source.toLowerCase().endsWith(".zip"))
    throw new LoaderError("--export must be a Convex export folder or .zip file.");
  const scratch = await mkdtemp(join(tmpdir(), "omni-convex-export-"));
  try {
    await chmod(scratch, 0o700);
    await run("unzip", ["-q", "-o", source, "-d", scratch]);
    return await readExportDirectory(scratch);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

function validTime(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value < 8.64e15;
}

export function planLoad(exported: ConvexExport): LoadPlan {
  const rejected: Record<string, number> = {};
  const reject = (reason: RejectReason, count = 1) => {
    rejected[reason] = (rejected[reason] ?? 0) + count;
  };
  const candidates: ProfileRow[] = [];
  for (const doc of exported.users) {
    if (typeof doc._id !== "string" || doc._id === "" || !validTime(doc._creationTime)) {
      reject("invalid_document");
      continue;
    }
    const email = typeof doc.email === "string" ? doc.email.trim().toLowerCase() : "";
    if (!emailShape.test(email)) {
      reject("email_missing");
      continue;
    }
    if (doc.emailVerified !== true) {
      reject("email_unverified");
      continue;
    }
    const name = typeof doc.fullName === "string" ? doc.fullName.trim() : "";
    if (name === "") {
      reject("display_name_missing");
      continue;
    }
    if ([...name].length > 80) {
      reject("display_name_too_long");
      continue;
    }
    if (/\u0000/.test(name) || /\u0000/.test(email)) {
      reject("invalid_text");
      continue;
    }
    const createdAtMs = validTime(doc.createdAt) ? doc.createdAt : doc._creationTime;
    let deletedAtMs: number | null = null;
    if (doc.isActive === false) {
      if (!validTime(doc.updatedAt)) {
        reject("invalid_timestamp");
        continue;
      }
      deletedAtMs = doc.updatedAt;
    }
    candidates.push({ legacyId: doc._id, emailLower: email, displayName: name, createdAtMs, deletedAtMs });
  }
  const emailCounts = new Map<string, number>();
  for (const doc of exported.users) {
    if (typeof doc.email !== "string") continue;
    const key = doc.email.trim().toLowerCase();
    emailCounts.set(key, (emailCounts.get(key) ?? 0) + 1);
  }
  const profiles = candidates.filter((row) => emailCounts.get(row.emailLower) === 1);
  if (profiles.length < candidates.length) reject("duplicate_email", candidates.length - profiles.length);
  profiles.sort((a, b) => (a.legacyId < b.legacyId ? -1 : a.legacyId > b.legacyId ? 1 : 0));
  const skipped: Record<string, number> = {};
  for (const table of AUTH_TABLES) if (exported.rows[table] !== undefined) skipped[table] = exported.rows[table];
  for (const [name, count] of Object.entries(exported.skippedComponents)) skipped[`_components/${name}`] = count;
  if (exported.storageFiles) skipped._storage = exported.storageFiles;
  return { source: { ...exported.rows }, profiles, rejected, skipped };
}

export function sqlText(value: string) {
  return `E'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

function sqlTime(ms: number | null) {
  return ms === null ? "NULL::timestamptz" : `pg_catalog.to_timestamp(${ms} / 1000.0)`;
}

const chunkHead =
  "INSERT INTO public.insforge_profiles (owner_id, display_name, created_at, deleted_at)\nSELECT u.id, v.display_name, v.created_at, v.deleted_at\nFROM (VALUES\n";
const chunkTail =
  "\n) AS v (email_lower, display_name, created_at, deleted_at)\nJOIN auth.users AS u ON pg_catalog.lower(u.email) = v.email_lower AND u.email_verified IS TRUE\nON CONFLICT (owner_id) DO NOTHING;\n";

export function renderChunks(profiles: ProfileRow[], maxBytes = MAX_CHUNK_BYTES) {
  const chunks: { sql: string; rows: number }[] = [];
  let lines: string[] = [];
  const overhead = Buffer.byteLength(chunkHead + chunkTail);
  let size = overhead;
  for (const row of profiles) {
    const line = `(${sqlText(row.emailLower)}, ${sqlText(row.displayName)}, ${sqlTime(row.createdAtMs)}, ${sqlTime(row.deletedAtMs)})`;
    const add = Buffer.byteLength(line) + 2;
    if (overhead + add > maxBytes) throw new LoaderError(`User ${row.legacyId} does not fit in one ${maxBytes}-byte chunk.`);
    if (lines.length && size + add > maxBytes) {
      chunks.push({ sql: chunkHead + lines.join(",\n") + chunkTail, rows: lines.length });
      lines = [];
      size = overhead;
    }
    lines.push(line);
    size += add;
  }
  if (lines.length) chunks.push({ sql: chunkHead + lines.join(",\n") + chunkTail, rows: lines.length });
  return chunks;
}

export const COUNTS_SQL =
  "SELECT 'auth.users' AS target_table, pg_catalog.count(*) AS row_count FROM auth.users\nUNION ALL SELECT 'public.insforge_profiles', pg_catalog.count(*) FROM public.insforge_profiles\nUNION ALL SELECT 'public.insforge_profiles (visible)', pg_catalog.count(*) FROM public.insforge_profiles WHERE deleted_at IS NULL\nORDER BY 1;\n";

function contains(root: string, target: string) {
  const rel = relative(root, target);
  return rel === "" || (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`));
}

async function repoRoot() {
  const { stdout } = await run("git", ["rev-parse", "--show-toplevel"], { cwd: import.meta.dir ?? process.cwd() }).catch(
    () => ({ stdout: "" })
  );
  return stdout.trim() ? realpath(stdout.trim()) : null;
}

export async function writeLoad(plan: LoadPlan, out: string) {
  const target = resolve(out);
  const root = await repoRoot();
  if (root && contains(root, target)) throw new LoaderError("--out must be outside the repository.");
  if (await exists(target)) {
    if ((await readdir(target)).length) throw new LoaderError(`--out must be empty or new: ${target}`);
  } else {
    await mkdir(target, { recursive: true, mode: 0o700 });
  }
  const real = await realpath(target);
  if (root && contains(root, real)) throw new LoaderError("--out must be outside the repository.");
  await chmod(real, 0o700);
  const chunks = renderChunks(plan.profiles);
  const manifest = chunks.map((chunk, index) => ({
    file: `load-${String(index + 1).padStart(5, "0")}.sql`,
    rows: chunk.rows,
    bytes: Buffer.byteLength(chunk.sql),
  }));
  for (const [index, chunk] of chunks.entries())
    await writeFile(join(real, manifest[index].file), chunk.sql, { mode: 0o600 });
  await writeFile(join(real, "counts.sql"), COUNTS_SQL, { mode: 0o600 });
  const report = {
    target: "public.insforge_profiles",
    source: plan.source,
    mapped: { insforge_profiles: plan.profiles.length },
    rejected: plan.rejected,
    skipped: plan.skipped,
    chunks: manifest,
  };
  await writeFile(join(real, "report.json"), `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 });
  return { out: real, report };
}

const usage = "Usage: bun scripts/convex-import/omniagent-loader.ts --export <folder|zip> --out <new folder outside the repo>";

export async function main(args: string[]) {
  let values: { export?: string; out?: string };
  try {
    ({ values } = parseArgs({ args, options: { export: { type: "string" }, out: { type: "string" } } }));
  } catch {
    throw new LoaderError(usage);
  }
  if (!values.export || !values.out) throw new LoaderError(usage);
  const plan = planLoad(await readExport(values.export));
  const { out, report } = await writeLoad(plan, values.out);
  const lines = [
    `Output: ${out}`,
    "Source rows per Convex table:",
    ...Object.entries(report.source).map(([name, count]) => `  ${name}: ${count}`),
    `Mapped to public.insforge_profiles: ${report.mapped.insforge_profiles}`,
    "Rejected users:",
    ...(Object.keys(report.rejected).length
      ? Object.entries(report.rejected).map(([name, count]) => `  ${name}: ${count}`)
      : ["  none"]),
    "Skipped (never loaded):",
    ...(Object.keys(report.skipped).length
      ? Object.entries(report.skipped).map(([name, count]) => `  ${name}: ${count}`)
      : ["  none"]),
    `Chunks: ${report.chunks.map((chunk) => `${chunk.file} (${chunk.rows} rows)`).join(", ") || "none"}`,
  ];
  console.log(lines.join("\n"));
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof Error ? error.message : "Loader failed.");
    process.exit(error instanceof LoaderError ? 2 : 1);
  });
}
