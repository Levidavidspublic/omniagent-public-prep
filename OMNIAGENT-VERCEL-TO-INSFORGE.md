# OmniAgent Vercel → InsForge (prep only)

Updated 25 Nov 2026, 14:48 Asia/Jerusalem (first written 14:29 the same day). Prep only: no production cutover, no DNS or domain changes, nothing deleted on Vercel, no spending, no plan changes, and no terms accepted. Draft PR only; do not merge.

## Verdict

The Vercel inventory for project `omniagent` is complete. Device login succeeded at 14:35 Asia/Jerusalem (user code `FQWC-DXSJ`; page said "Device connected"). A new InsForge project named `omniagent` was created on the free plan. Existing project `insforge-app` was not reused (purpose unclear). A preview-only `deployments deploy` of the monorepo (so `apps/web` can build via `pnpm --filter @app/web`) uploaded source but failed to start: InsForge returned HTTP 500 `Failed to fetch Vercel credentials: Internal Server Error`. `deployments metadata` also returned HTTP 500. There is no preview URL, so no load check. No env values were set (the CLI only accepts secrets on argv). Billing stayed plan `free`, credits $0.00, no Stripe customer. Vercel production, domains and DNS were left as found.

## 1. Vercel inventory

Team: `amit-levins-projects` (`team_pKUlubqYgJgLghhTPNLjibOD`).

Source: `user-Vercel-xai` MCP for project, domains and deployments (`user-Vercel` returned 403 for this team and was not retried). Full build settings, crons and env **names** came from Executor Vercel (`division6066`) with `decrypt=false`; values were stripped before they left Executor. Hidden production env count: 0.

### Project

| Field | Value |
|---|---|
| Name | `omniagent` |
| Project id | `prj_9dqNMOcZBDI7MYxPaK8ZuBsw5kWJ` |
| Created | 17 Sep 2026, 08:49 Asia/Jerusalem |
| Last updated | 22 Nov 2026, 16:24 Asia/Jerusalem |
| Framework | nextjs |
| Node | 24.x |
| Git link | GitHub `Levidavidspublic/omniagent` |
| Production git branch in Vercel | `master` (not touched) |
| Root directory | `apps/web` |
| Files outside the root directory | allowed (`sourceFilesOutsideRootDirectory`: true) |
| Install command | `cd ../.. && pnpm install` |
| Build command | `cd ../.. && pnpm --filter @app/web build` |
| Output directory | unset in the project (`null`); Next.js default is `.next`. `apps/web/next.config.ts` does not set a custom `output` or `distDir`. |
| Dev command | unset |
| Ignore build step | skip `docs-sync/*` and `wiki-sync/*`; also skip when the diff vs `HEAD^` is only `docs` or `*.md` |
| Serverless region | iad1 |
| Compute | Fluid on; elastic concurrency on; elastic build machine (4 cores, 8 GB, label `standard`) |
| `live` flag | false |
| Plan on the current production deployment | pro (already; not changed) |
| SSO protection | enabled for all deployments except custom domains |
| Password / trusted IPs | off |
| OIDC | configured (`oidc.vercel.com/amit-levins-projects`) |
| Speed Insights / Web Analytics | both configured (Web Analytics and Speed Insights ids exist; Speed Insights `hasData` is false) |
| Other Vercel projects matching "omni" | `omni-tutor-preview` (`prj_0TuFAWcbMlkbnfj6KdqSL1wPG0A3`) — a different project, not inventoried here |

Repo `vercel.json` at the repository root (integration) also says framework `nextjs`, `installCommand: pnpm install`, `buildCommand: pnpm --filter @app/web build`. That file has no `outputDirectory` and no `crons`. The dashboard settings above are the ones Vercel actually uses, because the project root is `apps/web` and the install/build commands `cd ../..` first.

### Domains

| Domain | Notes | Verified | First seen |
|---|---|---|---|
| `preview.omniagent1.dev` | git branch `integration`; no redirect | yes | 1 Oct 2026, 13:42 Asia/Jerusalem |
| `www.omniagent1.dev` | production custom domain; no redirect | yes | 1 Oct 2026, 13:33 Asia/Jerusalem |
| `omniagent1.dev` | 308 redirect to `www.omniagent1.dev` | yes | 1 Oct 2026, 13:33 Asia/Jerusalem |
| `omniagent-eight.vercel.app` | default Vercel hostname | yes | 17 Sep 2026, 08:49 Asia/Jerusalem |
| `omniagent-amit-levins-projects.vercel.app` | automatic production alias | — | listed on the project and on the current production target |
| `omniagent-git-master-amit-levins-projects.vercel.app` | automatic alias for git `master` | — | listed on the project and on the current production target |

No custom environments. Custom domains were not changed.

### Deployments (salient)

Current production target (READY, PROMOTED): `dpl_3sLwiZDrUctn2WehY2TZp9AXZV81`, 22 Sep 2026, 18:46 Asia/Jerusalem. It is a forced redeploy of the initial commit `12335cca1c303865b4fa26b1b00b05d52c57d04c` on `master` from when the GitHub repo was still `Division6066/omniagent`. Inspector: https://vercel.com/amit-levins-projects/omniagent/3sLwiZDrUctn2WehY2TZp9AXZV81. URL: `omniagent-lo8g6vpoe-amit-levins-projects.vercel.app`. Runtime stat on that deployment: 5 Node lambdas.

Recent git previews (integration and later branches, 22–24 Nov 2026 Asia/Jerusalem) were CANCELED, including an integration deploy of `812dc05a0d23e8d41a8984680474ea070d51bac2` at 24 Nov 2026, 19:17 Asia/Jerusalem. The newest READY preview found was `dpl_3Y9yhPdfJBXGHgyZ3qj8wFhBDgjY` from branch `t/245-rf-242-3` on 20 Nov 2026, 23:52 Asia/Jerusalem (`omniagent-hx3rh14ju-amit-levins-projects.vercel.app`).

Production was not changed.

### Cron jobs

Crons are enabled on the project (`enabledAt` 17 Sep 2026, 08:49 Asia/Jerusalem; `disabledAt` null). **Definitions: none** (`crons.definitions` is `[]`). The project `jobs` object is empty. Repo `vercel.json` has no `crons` key. Nothing to move.

### Edge / serverless functions

Project and deployments are type `LAMBDAS` (serverless). Default function region: iad1. Fluid Compute is on.

On the current **production** deployment (the Sept 2026 initial commit) Vercel recorded 5 Node lambdas. That is stale relative to `integration`.

On **integration** source, serverless App Router handlers are:

- `POST/GET` surfaces under `apps/web/app/api/`:
  - `/api/checkout/card`
  - `/api/checkout/crypto`
  - `/api/checkout/status`
  - `/api/firebase/authorized-domain`
  - `/api/firebase/delete-account`
  - `/api/firebase/deliver-link`
  - `/api/firebase/health`
  - `/api/firebase/magic-link`
  - `/api/firebase/whoami`
  - `/api/waitlist`
  - `/api/waitlist/note`
  - `/api/webhooks/nowpayments`
  - `/api/webhooks/whop`
- Edge middleware: `apps/web/middleware.ts` (matcher includes pages and `/api` / `/trpc`). This is Vercel Edge Middleware, not a named Edge Function list.

A live function inventory for a current `integration` deployment is UNKNOWN, because no READY deployment of `integration` was found.

### Environment variable names (values never read)

53 records, 32 unique names, `hiddenProductionEnvCount` = 0. Types below are Vercel's (`plain` / `encrypted` / `sensitive`).

| Name | Targets | Type |
|---|---|---|
| `NEXT_PUBLIC_DATA_BACKEND` | preview | plain |
| `BETA_ALLOWLIST_EMAILS` | production, preview | sensitive |
| `ABLITERATION_API_KEY` | production; preview (separate records) | sensitive |
| `RUNWARE_API_KEY` | production, preview | sensitive |
| `DEEPINFRA_API_KEY` | production; preview (separate records) | sensitive |
| `UNCENSOREDLLM_API_KEY` | production, preview | sensitive |
| `SILK_API_KEY` | production, preview | sensitive |
| `RESEND_FROM_EMAIL` | production, preview | sensitive |
| `RESEND_API_KEY` | production, preview | sensitive |
| `NOWPAYMENTS_IPN_SECRET` | production; preview (separate records) | sensitive |
| `NOWPAYMENTS_API_KEY` | production; preview (separate records) | sensitive |
| `GCP_PROJECT_ID` | production; preview (separate records) | sensitive |
| `GCP_PROJECT_NUMBER` | production; preview (separate records) | sensitive |
| `GCP_WORKLOAD_IDENTITY_POOL_ID` | production; preview (separate records) | sensitive |
| `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID` | production; preview (separate records) | sensitive |
| `GCP_SERVICE_ACCOUNT_EMAIL` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | preview | encrypted |
| `NEXT_PUBLIC_POLAR_YEARLY_PRODUCT_ID` | preview | encrypted |
| `NEXT_PUBLIC_POLAR_MONTHLY_PRODUCT_ID` | preview | encrypted |
| `CONVEX_DEPLOY_KEY` | production; preview (separate records) | sensitive |
| `NEXT_PUBLIC_CONVEX_URL` | production; preview+development | encrypted |
| `Omni_agent_convex_Cloud_prod` | production | sensitive |
| `Omni_agent_convex_Cloud_development` | production | sensitive |
| `TOGETHER_API_KEY` | production | sensitive |
| `FEATHERLESS_API_KEY` | production, preview, development (three records) | sensitive |
| `NANOGPT_API_KEY` | production, preview, development (three records) | sensitive |

Names in `apps/web/.env.example` on integration that were **not** present on the Vercel project:

- `CONVEX_DEPLOYMENT`
- `AUTH_RESEND_KEY`
- `NOWPAYMENTS_PAYOUT_CURRENCY`
- `WHOP_API_KEY`
- `WHOP_WEBHOOK_SECRET`
- `WHOP_ACCOUNT_ID`
- `WHOP_PLAN_ID_TRIAL`
- `WHOP_PLAN_ID_TIER_1` through `WHOP_PLAN_ID_TIER_6`
- `OMNI_PAYMENTS_LIVE`
- `OMNI_SURFACE`
- `OMNI_DATA_STORE`

`apps/landing/.env.example` also has `NEXT_PUBLIC_WEB_APP_URL`. There is no separate landing Vercel project in this inventory; that name is not on the `omniagent` project.

## 2. InsForge work

CLI used: `npx -y @insforge/cli` (Platform API default `https://api.insforge.dev`).

Login (t971u, approved in the box browser):

- Method: `insforge login --device` (not `--user-api-key`; no key on argv).
- Verification URL and user code only were captured: `https://insforge.dev/auth/device?user_code=FQWC-DXSJ`.
- CLI exited 0 at 14:35 Asia/Jerusalem (`2026-11-25T12:35:03Z`) with "Authenticated as levidavidspublic@proton.me".
- `whoami`: logged in as `levidavidspublic@proton.me`, name Division6066, user id `f49d5265-54b8-4d06-91ce-95e9c35197b7`. Tokens were never printed.

Billing and list, after login and again after project create and after the failed deploys:

- Plan `free`, status `none`, current period end `-`, cancels at period end `no`.
- Credit balance $0.00. `stripeCustomerId` / `stripeSubscriptionId` were already null before create and were not changed.
- Official docs (free plan): 2 active projects, no credit card required, 600 site build minutes included. One project was already in use, so a second project was allowed. Create did not ask for a plan change, payment, or terms.
- `insforge list` before create: only `insforge-app` (id `6d625fe5-98f5-4b84-9f07-f8a22312b390`, Personal Org `71149e36-b37b-4121-aec1-5c2ea29a6b08`, region `eu-central`, appkey `us6xxnd6`, active). Purpose unclear — not reused.
- `insforge list` after create: that project plus `omniagent`.

Project create (scratch directory `/workspace/omniagent-insforge-prep/create-scratch`, so any template `.env.local` would not land in the app tree; a placeholder `.env.local` was pre-created so the CLI would not write credentials there; those files were never printed):

```
npx -y @insforge/cli create --name omniagent --org-id 71149e36-b37b-4121-aec1-5c2ea29a6b08 --template empty --region eu-central -y --json
```

Result (`--json`, no `api_key` in the payload):

- success: true
- name: `omniagent`
- id: `47c3d48d-12f6-4de3-b013-ccb339392983`
- region: `eu-central`
- appkey: `76rcesse`
- dashboard: `https://insforge.dev/dashboard/project/47c3d48d-12f6-4de3-b013-ccb339392983`
- template: `empty`

The directory was already linked after create. Deploy was run from that cwd with the source path as the argument, so the app worktree was not overwritten by `insforge link`.

Source for the deploy: a detached git worktree of `Levidavidspublic/omniagent` at `integration` commit `812dc05a0d23e8d41a8984680474ea070d51bac2` (24 Nov 2026, 19:15 Asia/Jerusalem). Same app tree as this branch, minus this inventory file. The box `gh` client is not logged in; the commit was already present in a local object store.

Deploy attempts (preview only: no `--env`, no `deployments slug`, no `domains`, no production flag — the CLI has none):

1. Direct upload of the monorepo root (475 files, 6,841,419 bytes). Failed during file PUT with `Failed to upload deployment file` (`INTERNAL_ERROR`). Failures were consistently on leading-dot paths such as `.github/...`, `.cursor/environment.json`, and `.firebaserc` (small text files, so not a size limit). First failed session id: `47cf402c-9a68-4645-8579-8f51c6318b0f`. Stuck `UPLOADING` sessions were cancelled with `insforge --json -y deployments cancel` (these were failed InsForge upload sessions, not Amit's Vercel production).
2. Legacy zip upload of the same tree, then again with a local-only `.vercelignore` (not committed) excluding `.github`, `.cursor`, `.agents`, `.claude`, `.firebaserc`, `.gitignore`, `apps/mobile`, `apps/landing`, `docs`, `e2e`, `evidence`, and `factory`. Zip upload itself succeeded. `POST /api/deployments/{id}/start` returned HTTP 500 `Failed to start deployment`. Deployment metadata: `error: "Failed to fetch Vercel credentials: Internal Server Error"`, `uploadMode: "legacy"`, `url: null`, `providerDeploymentId: null`, `provider: "vercel"`.
3. One delayed retry of the legacy zip path, same result.

Latest failed start (representative):

- id: `e7064452-67a1-45f0-bccc-086884f25d71`
- created: 25 Nov 2026, 14:48 Asia/Jerusalem (`2026-11-25T12:48:14Z`)
- status: `ERROR`
- url: none
- earlier legacy failures with the same credentials error: `45fc28d2-7d39-4b72-b973-bcd0352136ff`, `081322ae-091b-42e5-8c6e-be03a3f733ed`

`insforge --json deployments metadata` also returned HTTP 500 `Failed to get deployment metadata`. This looks like an InsForge-platform failure to obtain its own Vercel hosting credentials for the project (InsForge Deployment is built on the Vercel Platform API; it is not a cutover of team `amit-levins-projects` / project `prj_9dqNMOcZBDI7MYxPaK8ZuBsw5kWJ`). No dashboard or CLI step to attach Amit's Vercel account was taken. `insforge feedback` was not filed.

Env: no values were set. `deployments env set` / `deployments deploy --env` / `secrets add` all put values on argv. No documented stdin or file method. A preview that built but failed at runtime for missing env would have been acceptable; this deploy never started a build.

Confirmed from `--help` and the CLI (still true):

- `deployments deploy [directory]` uploads source to the **linked InsForge project's** `/api/deployments` endpoint and polls the build. Help text says this deploys a frontend "to Vercel", meaning InsForge's own frontend hosting.
- `deployments slug` and `domains` would change the published hostname — not run.
- 1Password dev vault item **InsForge API key** (`r36e75ti3xwfwcym2iywfuqmby`) was not used on argv. Device login was used instead.

Vercel production, domains and DNS were left as found.

## 3. What moved

- InsForge project `omniagent` (`47c3d48d-12f6-4de3-b013-ccb339392983`) was created on Personal Org, region `eu-central`.
- Several preview deploy sessions were created on that project and ended `CANCELED` or `ERROR`. None became READY. No public URL was issued.
- Nothing was created, changed, or deleted on the existing Vercel `omniagent` project.

## 4. What cannot move (or cannot move as-is)

- Custom domains `omniagent1.dev`, `www.omniagent1.dev`, `preview.omniagent1.dev` — DNS and domain cutover are out of scope.
- Vercel SSO protection, Speed Insights, Web Analytics, Fluid Compute, elastic build machines, and the ignore-build rule — Vercel-specific.
- Vercel OIDC → GCP Workload Identity (`GCP_WORKLOAD_IDENTITY_*`, `GCP_SERVICE_ACCOUNT_EMAIL`, `GCP_PROJECT_*`). Those tokens are issued for `oidc.vercel.com/amit-levins-projects`. They will not work on InsForge until a new identity federation is set up.
- Convex (`NEXT_PUBLIC_CONVEX_URL`, `CONVEX_DEPLOY_KEY`, `Omni_agent_convex_Cloud_*`) stays a separate backend. This task does not touch Convex.
- Current Vercel production (initial `master` commit from 22 Sep 2026) is stale versus `integration`. A later production cutover would be a separate, explicit job.
- Cron jobs: none to move.
- The landing app is not this Vercel project.
- Until InsForge can fetch Vercel credentials for this project, no InsForge frontend preview can start, regardless of repo layout or env.

## 5. UNKNOWN

- Why InsForge cannot fetch Vercel credentials for this new project (`Failed to fetch Vercel credentials: Internal Server Error` on start and on `deployments metadata`). Could be a platform incident, missing provisioning on a free-plan project, or an account-level hosting setup that is not exposed in `billing status`. Not a prompt for payment or terms (none was shown).
- Whether a later retry will succeed without a plan change. Do not change the plan or accept terms without a new ask.
- How `deployments deploy` treats this pnpm monorepo once start works (root `vercel.json` uses `pnpm install` and `pnpm --filter @app/web build`; Vercel dashboard uses `rootDirectory: apps/web` plus `cd ../..`). The upload contained the repo root. The build never ran, so this is still unproven.
- Live serverless/edge function list for a READY `integration` deployment (there isn't one).
- Whether `user-Vercel` (non-xAI) team access will be granted; inventory used `user-Vercel-xai` and Executor instead.
- Whether the 1Password item's unset `expires` field means the key has no expiry (item metadata does not say).
- Purpose of existing InsForge project `insforge-app` (left untouched).
- PART 3 (rename a dashboard key currently called "ZEEN") was out of scope for this pass.

## 6. Env names left for Amit to set on InsForge

There is no safe CLI stdin/file path for values. Do not use `deployments env set <key> <value>` or `deployments deploy --env '{...}'` with real secrets. Set them in the InsForge dashboard, or with a method that keeps the value on stdin / in an environment variable and never on argv. None of these were set in this pass.

Set at least the names that already exist on the Vercel **preview** target, from the 1Password dev vault by item name (never paste values in chat):

- `NEXT_PUBLIC_DATA_BACKEND`
- `BETA_ALLOWLIST_EMAILS`
- `ABLITERATION_API_KEY` (item: Abliteration API Credentials)
- `RUNWARE_API_KEY` (item: Runware OmniAgent)
- `DEEPINFRA_API_KEY` (item: DeepInfra API Credentials)
- `UNCENSOREDLLM_API_KEY` (item: UncensoredLLM - omniagent)
- `SILK_API_KEY` (item: Silk Compute Google - omniagent)
- `RESEND_FROM_EMAIL`
- `RESEND_API_KEY`
- `NOWPAYMENTS_IPN_SECRET` / `NOWPAYMENTS_API_KEY` (item: NOWPayments - OmniAgent)
- `GCP_*` and `NEXT_PUBLIC_FIREBASE_*` (preview records; WIF may not work off Vercel — see §4)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `NEXT_PUBLIC_POLAR_YEARLY_PRODUCT_ID` / `NEXT_PUBLIC_POLAR_MONTHLY_PRODUCT_ID`
- `CONVEX_DEPLOY_KEY` / `NEXT_PUBLIC_CONVEX_URL`
- `FEATHERLESS_API_KEY` / `NANOGPT_API_KEY`

Decide whether these example-only names are also needed: `AUTH_RESEND_KEY`, `WHOP_*`, `OMNI_PAYMENTS_LIVE`, `OMNI_SURFACE`, `NOWPAYMENTS_PAYOUT_CURRENCY`, `CONVEX_DEPLOYMENT`. They are not on the current Vercel project.

## 7. What's left for Amit

1. Device login is already done for this box. Do not print `~/.insforge/credentials.json`.
2. Unblock InsForge frontend hosting: the start and metadata APIs fail with `Failed to fetch Vercel credentials: Internal Server Error`. This is on the InsForge side, not in the OmniAgent repo. After it is fixed, retry a preview-only `insforge deployments deploy` of the monorepo (or documented `apps/web` layout). Do not set a slug or attach `omniagent1.dev`.
3. Set the env names in §6 in the InsForge dashboard (no argv). Expect WIF/OIDC to need new work if Firebase admin paths must work on InsForge.
4. Confirm the preview URL loads (HTTP status and title). Vercel SSO will not apply there.
5. Leave this draft PR unmerged. Do not apply labels here.
6. PART 3 (rename the dashboard key from "ZEEN" to "InsForge API key", never reveal it) is a separate step.
7. Existing project `insforge-app` is still there and was not reused.

Tempo's Vercel → InsForge move is not part of this document and was not started.
