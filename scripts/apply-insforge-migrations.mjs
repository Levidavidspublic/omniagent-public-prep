import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const database = "insforge_apply";

function psql(args, databaseName = "postgres") {
  const result = spawnSync(
    "sudo",
    ["-u", "postgres", "psql", "-d", databaseName, "-v", "ON_ERROR_STOP=1", ...args],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

psql(["-c", `DROP DATABASE IF EXISTS ${database}`]);
psql(["-c", `CREATE DATABASE ${database}`]);
psql(["-f", join(root, "scripts/insforge-auth-stub.sql")], database);

const migrations = readdirSync(join(root, "migrations"))
  .filter((name) => name.endsWith(".sql"))
  .sort();

for (const name of migrations) {
  psql(["-f", join(root, "migrations", name)], database);
}

psql(["-f", join(root, "scripts/insforge-rls-assert.sql")], database);
console.log(`insforge migrations apply: ${migrations.length} files on local postgres ${database}`);
