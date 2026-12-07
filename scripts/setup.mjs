#!/usr/bin/env node
/**
 * Bootstrap a fresh clone: local env stubs from the examples.
 * Safe to re-run. Does not print secret file contents.
 */
import { existsSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function ensureEnvExampleCopy(appRel, exampleName, targetName) {
  const example = join(root, appRel, exampleName);
  const target = join(root, appRel, targetName);
  if (!existsSync(example)) {
    console.warn(`skip: missing ${exampleName} under ${appRel}`);
    return;
  }
  if (existsSync(target)) {
    console.log(`keep existing ${appRel}/${targetName}`);
    return;
  }
  writeFileSync(target, readFileSync(example));
  console.log(`created ${appRel}/${targetName} from ${exampleName} (fill in values)`);
}

console.log("=== monorepo-template setup ===");
console.log("Root:", root);

// Local env stubs from examples (never overwrite). Values stay empty.
ensureEnvExampleCopy("apps/web", ".env.example", ".env.local");
ensureEnvExampleCopy("apps/mobile", ".env.example", ".env.local");
ensureEnvExampleCopy("apps/landing", ".env.example", ".env.local");

console.log(`
=== Next steps ===
1. Fill names only, from the dev vault, never in git:
   - apps/web/.env.local      → NEXT_PUBLIC_INSFORGE_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY
   - apps/mobile/.env.local   → EXPO_PUBLIC_INSFORGE_URL, EXPO_PUBLIC_INSFORGE_ANON_KEY
2. Vercel (web):     pnpm run vercel:web
3. Vercel (landing): pnpm run vercel:landing
4. Expo Go:          pnpm dev:mobile   (scan QR with Expo Go)
5. Dev web:          pnpm dev:web
`);
