# Local E2E for the kitchen

```bash
e2e/local/e2e-run.sh <sha> <outdir> [done-command]
e2e/local/e2e-run.sh "$(git rev-parse HEAD)" ./out/local-e2e 'pnpm lint'
```

The harness checks out a commit already present in the source repo into a dedicated detached worktree. It starts Next on `127.0.0.1`, runs the optional DONE command from the worktree root with `CI=1`, and runs the existing `e2e/preview` suite with `PLAYWRIGHT_BASE_URL` set to that local server. It stops the server process group on exit and writes `summary.json` in the output directory.

Use a separate output directory for each run. The harness serializes use of its worktree and reuses installed dependencies by hash. The workspace uses its frozen pnpm lockfile. The standalone Playwright package currently has no lockfile, so its pinned manifest is the cache key. Both installs use the local pnpm store offline. Run on the Linux kitchen host with the pinned pnpm, Node, the required packages in the store, and matching Playwright Chromium binaries.

| Environment override | Default | Purpose |
| --- | --- | --- |
| `OMNI_MAIN` | `/workspaces/omniagent` | Source Git checkout with the requested commit |
| `OMNI_E2E_DIR` | `/workspaces/e2e-omniagent` | Dedicated directory for `wt/`, the run lock and install hashes |
| `OMNI_E2E_PORT` | `13400` | Loopback Next port |
| `PLAYWRIGHT_BROWSERS_PATH` | `/workspaces/.ms-playwright` | Absolute path to the existing browser cache |

The app, DONE command and Playwright run with a restricted environment. The Convex URL is a loopback placeholder. The harness uses no real keys and performs no deployments. The preview suite includes a Firebase health check that expects the configured preview identity. Its result appears in the local report alongside the other tests.

## Result

| `summary.json` field | Meaning |
| --- | --- |
| `sha` | Resolved commit SHA, or the input if checkout failed before resolving it |
| `secs` | Elapsed seconds after acquiring the worktree lock |
| `stopped_at` | Last stage reached, with `finished` once Playwright exits |
| `done_rc`, `pw_rc` | Exit codes from DONE and Playwright, or `null` if unavailable |
| `pw` | Counts for `expected`, `unexpected`, `flaky` and `skipped`. Unavailable counts are `null`. |
| `pw_failures` | Up to 200 unexpected results formatted as `file :: suite > title [project]` |
| `pw_error` | Reason the Playwright report could not be read, when applicable |

The harness exits `2` on checkout errors, `3` on install errors and `5` if Next cannot start. A completed run exits `0`. Read `done_rc` and `pw_rc` to determine whether the checks passed. The output directory also contains the stage logs, raw `pw.json` and exit-code files.

```bash
pnpm exec node --test e2e/local/summarize.test.ts
bash -n e2e/local/e2e-run.sh
```
