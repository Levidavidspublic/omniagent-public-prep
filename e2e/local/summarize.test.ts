import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { summarize } from "./summarize.mjs";

const context = { sha: "abc123", secs: 42, stoppedAt: "finished", doneRc: 0, pwRc: 0 };

test("summarizes a passing run", () => {
  const stats = { expected: 5, unexpected: 0, flaky: 1, skipped: 2 };
  const report = {
    stats,
    suites: [{ title: "smoke.spec.ts", specs: [{ tests: [{ status: "expected" }] }] }],
  };
  assert.deepEqual(summarize(report, context), {
    sha: "abc123",
    secs: 42,
    stopped_at: "finished",
    done_rc: 0,
    pw: stats,
    pw_failures: [],
    pw_rc: 0,
  });
});

test("formats two unexpected results from nested suites", () => {
  const file = "firebase.spec.ts";
  const report = {
    stats: { expected: 1, unexpected: 2, flaky: 1, skipped: 1 },
    suites: [
      {
        title: file,
        suites: [
          {
            title: "Firebase",
            specs: [
              {
                file,
                title: "shows sign-in",
                tests: [{ status: "unexpected", projectName: "chromium" }, { status: "flaky" }],
              },
            ],
            suites: [
              {
                title: "Infra",
                specs: [
                  {
                    file,
                    title: "returns healthy",
                    tests: [{ status: "unexpected", projectName: "firefox" }, { status: "skipped" }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
  const summary = summarize(report, { ...context, doneRc: 3, pwRc: 1 });
  assert.deepEqual(summary.pw, report.stats);
  assert.equal(summary.done_rc, 3);
  assert.equal(summary.pw_rc, 1);
  assert.deepEqual(summary.pw_failures, [
    "firebase.spec.ts :: Firebase > shows sign-in [chromium]",
    "firebase.spec.ts :: Firebase > Infra > returns healthy [firefox]",
  ]);
});

test("caps the failure list without changing the count", () => {
  const failures = Array.from({ length: 201 }, (_, index) => ({
    file: "smoke.spec.ts",
    title: `case ${index + 1}`,
    tests: [{ status: "unexpected", projectName: "chromium" }],
  }));
  const summary = summarize(
    {
      stats: { expected: 0, unexpected: failures.length, flaky: 0, skipped: 0 },
      suites: [{ specs: failures }],
    },
    context,
  );
  assert.equal(summary.pw.unexpected, 201);
  assert.equal(summary.pw_failures.length, 200);
  assert.equal(summary.pw_failures.at(-1), "smoke.spec.ts :: case 200 [chromium]");
});

const summarizeScript = fileURLToPath(new URL("./summarize.mjs", import.meta.url));
const run = promisify(execFile);

for (const [name, contents, error] of [
  ["missing", undefined, /missing/i],
  ["malformed", "{ unfinished", /invalid JSON/i],
] as const) {
  test(`writes a summary when pw.json is ${name}`, async (t) => {
    const outdir = mkdtempSync(join(tmpdir(), "omni-summary-"));
    t.after(() => rmSync(outdir, { recursive: true, force: true }));
    writeFileSync(join(outdir, "done.rc"), "7\n");
    if (contents !== undefined) writeFileSync(join(outdir, "pw.json"), contents);

    await run(process.execPath, [summarizeScript, outdir, "playwright_install", "2", "abc123"]);
    const summary = JSON.parse(readFileSync(join(outdir, "summary.json"), "utf8"));
    assert.equal(summary.sha, "abc123");
    assert.equal(summary.secs, 2);
    assert.equal(summary.stopped_at, "playwright_install");
    assert.equal(summary.done_rc, 7);
    assert.equal(summary.pw_rc, null);
    assert.deepEqual(summary.pw, { expected: null, unexpected: null, flaky: null, skipped: null });
    assert.deepEqual(summary.pw_failures, []);
    assert.match(summary.pw_error, error);
  });
}
