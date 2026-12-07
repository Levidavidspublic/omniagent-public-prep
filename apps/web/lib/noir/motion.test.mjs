import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

function cssFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? cssFiles(path) : path.endsWith(".css") ? [path] : [];
  });
}

function seconds(value) {
  const match = value.match(/(?:^|\s)(\d*\.?\d+)(ms|s)(?:\s|$)/);
  if (!match) {
    return null;
  }
  const amount = Number(match[1]);
  return match[2] === "ms" ? amount / 1000 : amount;
}

function shortInfiniteAnimations(value) {
  const animations = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (character === "," && depth === 0) {
      animations.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  animations.push(value.slice(start).trim());
  return animations.filter((animation) => {
    const duration = seconds(animation);
    return /\binfinite\b/.test(animation) && duration !== null && duration < 11;
  });
}

test("A short infinite animation cannot borrow a longer animation's duration", () => {
  const sample = "kenburns 18s cubic-bezier(0.2, 0.3, 0.4, 0.5) infinite, chipbob 7s linear infinite";
  assert.deepEqual(shortInfiniteAnimations(sample), ["chipbob 7s linear infinite"]);
});

test("CSS has no infinite animation with a steady beat under 11 seconds", () => {
  const files = ["app", "components"].flatMap((directory) => cssFiles(join(WEB_ROOT, directory)));
  const violations = [];
  for (const file of files) {
    const css = readFileSync(file, "utf8");
    for (const declaration of css.matchAll(/animation\s*:\s*([^;]+);/g)) {
      for (const animation of shortInfiniteAnimations(declaration[1])) {
        violations.push(`${file.slice(WEB_ROOT.length)}: ${animation}`);
      }
    }
  }
  assert.deepEqual(violations, []);
});

test("Noir supplies a global reduced-motion stop", () => {
  const motion = readFileSync(
    join(WEB_ROOT, "components/noir/shared/motion.css"),
    "utf8"
  );
  assert.match(motion, /prefers-reduced-motion:\s*reduce/);
  assert.match(motion, /animation:\s*none\s*!important/);
  assert.match(motion, /transition:\s*none\s*!important/);
});
