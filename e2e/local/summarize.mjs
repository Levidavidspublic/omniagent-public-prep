import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const counters = ["expected", "unexpected", "flaky", "skipped"];
const maxFailures = 200;

function collectFailures(suite, parents, failures) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      if (test.status === "unexpected") {
        const title = [...parents, spec.title].join(" > ");
        failures.push(`${spec.file} :: ${title} [${test.projectName}]`);
        if (failures.length === maxFailures) return;
      }
    }
  }
  for (const child of suite.suites ?? []) {
    collectFailures(child, [...parents, child.title], failures);
    if (failures.length === maxFailures) return;
  }
}

export function summarize(pwJson, { sha, secs, stoppedAt, doneRc, pwRc }) {
  const summary = {
    sha,
    secs,
    stopped_at: stoppedAt,
    done_rc: doneRc ?? null,
    pw: Object.fromEntries(counters.map((key) => [key, null])),
    pw_failures: [],
    pw_rc: pwRc ?? null,
  };

  if (pwJson === undefined) {
    summary.pw_error = "Missing Playwright report (pw.json).";
    return summary;
  }

  const { stats, suites } = pwJson ?? {};
  if (!Array.isArray(suites) || !counters.every((key) => Number.isInteger(stats?.[key]))) {
    summary.pw_error = "Invalid Playwright report (pw.json).";
    return summary;
  }

  const failures = [];
  try {
    // The top-level suites are files, which already appear before `::`.
    for (const suite of suites) {
      collectFailures(suite, [], failures);
      if (failures.length === maxFailures) break;
    }
  } catch {
    summary.pw_error = "Invalid Playwright suites (pw.json).";
    return summary;
  }
  summary.pw = Object.fromEntries(counters.map((key) => [key, stats[key]]));
  summary.pw_failures = failures;
  return summary;
}

function readExitCode(path) {
  try {
    const value = readFileSync(path, "utf8").trim();
    return /^\d+$/.test(value) ? Number(value) : null;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return null;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [outdir, stoppedAt, secs, sha] = process.argv.slice(2);
  if (process.argv.length !== 6) {
    console.error("Usage: summarize.mjs <outdir> <stopped_at> <secs> <sha>");
    process.exit(1);
  }

  let pwJson;
  let readError;
  try {
    const report = readFileSync(join(outdir, "pw.json"), "utf8");
    if (report.trim()) pwJson = JSON.parse(report);
  } catch (error) {
    if (error instanceof SyntaxError) readError = "Invalid JSON in pw.json.";
    else if (error.code !== "ENOENT") readError = "Could not read pw.json.";
  }
  const summary = summarize(pwJson, {
    sha,
    secs: Number(secs),
    stoppedAt,
    doneRc: readExitCode(join(outdir, "done.rc")),
    pwRc: readExitCode(join(outdir, "pw.rc")),
  });
  if (readError) summary.pw_error = readError;
  writeFileSync(join(outdir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
}
