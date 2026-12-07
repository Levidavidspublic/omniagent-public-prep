# Factory slots — this repo's fill
<!-- Path: factory/SLOTS.md. The ONLY file that names tools. To swap a tool, edit one row.
     Everything else (AGENTS.md, CLAUDE.md, the skill) stays as it is. Review weekly. -->

Configure only until `TEMPO-PROVEN.md` exists and Amit says go. Factory runs stay paused (`FACTORY_PAUSED=true`). This change does not start a lane, a ticket, or a deploy.

## Slots
| Slot | Role | Tool | Status |
|---|---|---|---|
| A-1 | Intake interviewer | UNKNOWN | pick one |
| A-2 | Doc writer | UNKNOWN | pick one |
| A-3 | Consistency check | UNKNOWN | pick one |
| A-4 | Doc store | In-repo `docs/` today (PRD, TRD, contracts, tickets, wiki, vision, roadmap). Evergreen AGENTS.md says the six docs live in the doc store, not in this repo. Which store is authoritative after Tempo is proven: UNKNOWN | |
| A-5 | Ticket sync | UNKNOWN | not built |
| B-1 | Ticket queue | GitHub Issues, org Levidavidspublic | repo `Levidavidspublic/omniagent` |
| B-2 | Dispatcher | Copilot (gh-aw), claude-haiku-4.5, routing only | gh-aw is not in this repo. Paused |
| B-3a | Agent lane A | Cursor cloud agent | paused |
| B-3b | Agent lane B | Claude Code in GitHub Actions (subscription token as org secret `CLAUDE_CODE_OAUTH_TOKEN`) | paused. Whether the secret is set: UNKNOWN (actions secrets HTTP 403) |
| B-3c | Agent lane C | Codex cloud via @codex (subscription only, never an OpenAI API key) | paused |
| B-4 | Checks | GitHub Actions CI + Playwright | `ci` runs `pnpm typecheck`, `pnpm lint`, `pnpm -r --if-present test`, `pnpm build`. Browser check is `e2e-preview` |
| B-5 | Review gate | Cursor Bugbot (interim, set 2026-10-05); CodeRabbit optional later | whether Bugbot is installed: UNKNOWN. `HARD_RULES.md` still names Greptile |
| B-6 | Auto-merge | GitHub auto-merge (private repo). Public repos would use the GitHub merge queue | OFF. No merge bot. No Factory App. No `FACTORY_APP_*`. Do not enable it in this phase |
| B-7 | Preview host | Vercel preview | repo variable `FACTORY_HAS_PREVIEW` decides the e2e job. Value: UNKNOWN (variables HTTP 403) |
| — | Backend | InsForge replaces Firebase Auth and Firestore (Amit, 2026-11-26). Plan: `docs/backlog/INSFORGE-BACKEND-PLAN.md`. App client: `@insforge/sdk` only. No direct `pg` client and no Supabase client or backend. | Convex stays frozen in `packages/backend/convex/`. Existing Firebase paths stay until a separate cutover. This row does not unpause the factory or authorize a hosted cutover. |
| C-1 | Secrets vault | UNKNOWN | 1Password was the template guess. Not verified here |
| C-2 | Configurator | UNKNOWN | Grok Bot was the template guess. Not verified here |
| C-3 | Code map | Graphify 0.9.74 + Understand-Anything (MIT); Archify (diagrams) | Refresh and query the code-map tools at every loop start. Graphify workflow already runs on push to `integration` (artifact `graphify-code-graph`). Understand-Anything installation is proposed by config PR #190, not installed by this rule-adoption PR. Archify: UNKNOWN (no package, no workflow, no map) |
| C-4 | Memory log | Basic Memory | connector was not available in the session that wrote this file |

## Code model of the week
Mid-tier by BILLING only. Amit fills this in:
- code model: ______
- fallback: ______

`FACTORY_MODEL_*`: UNKNOWN (repo variables were not readable, HTTP 403). `CURSOR_MODEL_ID` is named in the dispatcher workflow. Its value was not read.

## Stack (this repo, not the template)
- Package manager: `pnpm@10.26.2` (`package.json` `packageManager`). Lockfile: `pnpm-lock.yaml`. No `package-lock.json`, `bun.lock`, or `yarn.lock`.
- Workspace: `apps/*`, `packages/*`.
- Backend: InsForge, through `@insforge/sdk` only. No direct `pg` client and no Supabase client or backend. Old Convex folder `packages/backend` (functions in `packages/backend/convex/`) stays frozen. Existing Firebase code stays in `apps/web/lib/firebase/` and `apps/web/app/api/firebase/` until a separate cutover.
- `packages/core` and `packages/ui` are not in this repo.
- Shells present: `apps/web`, `apps/mobile`, `apps/landing`. No desktop app.
- Web UI: shadcn (`apps/web/components.json`), Tailwind v4 (`tailwindcss` ^4 in `apps/web`).
- Mobile UI: NativeWind (`apps/mobile`).
- Default branch: `integration`. Live branch Amit merges: `master`. This change does not touch `master`.

## Commands
From this repo's `package.json` scripts. Missing script = UNKNOWN.

| Purpose | Command |
|---|---|
| install | `pnpm install` |
| dev | `pnpm dev` |
| test | UNKNOWN |
| lint | `pnpm lint` |
| typecheck | `pnpm typecheck` |
| build | `pnpm build` |
| e2e | `playwright test` in `e2e/preview` (script `test` in `e2e/preview/package.json`). No root `e2e` script |

CI install, from `.github/workflows/ci.yml`, is `pnpm install --frozen-lockfile`. CI unit tests, same file, are `pnpm -r --if-present test` because no workspace package has a `test` script. The e2e workflow runs `npx playwright test` in `e2e/preview` only when `FACTORY_HAS_PREVIEW` is `true`.

## Secrets (names only, never values)
Set or unset was not readable (HTTP 403). Names found in `.env.example`, app config, or workflow files:

- `CONVEX_DEPLOYMENT`
- `CONVEX_DEPLOY_KEY_TEST`
- `CONVEX_SITE_URL`
- `NEXT_PUBLIC_CONVEX_URL`
- `EXPO_PUBLIC_CONVEX_URL`
- `NEXT_PUBLIC_WEB_APP_URL`
- `NEXT_PUBLIC_POLAR_MONTHLY_PRODUCT_ID`
- `NEXT_PUBLIC_POLAR_YEARLY_PRODUCT_ID`
- `NEXT_PUBLIC_TERMS_URL`
- `NEXT_PUBLIC_PRIVACY_URL`
- `POLAR_ACCESS_TOKEN`
- `POLAR_SUCCESS_URL`
- `EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY`
- `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`
- `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`
- `EXPO_PUBLIC_PRIVACY_POLICY_URL`
- `EXPO_PUBLIC_TERMS_OF_SERVICE_URL`
- `CLAUDE_CODE_OAUTH_TOKEN`
- `CURSOR_API_KEY`
- `VERCEL_AUTOMATION_BYPASS_SECRET`
- `PLAYWRIGHT_BASE_URL`
- `NOWPAYMENTS_API_KEY`
- `NOWPAYMENTS_IPN_SECRET`
- `WHOP_API_KEY`
- `WHOP_WEBHOOK_SECRET`

## Schedule
- Factory runs are paused. `FACTORY_PAUSED=true`. Configure only until Tempo is proven and Amit says go.
- Quiet days: ______
- Code model of the week: ______
- Agents take the date from the system clock.
- Existing dispatcher skips Friday and Saturday (Asia/Jerusalem). That workflow was not edited here.

## Follow-ons already on push to `integration`
Not added or edited in this change.

- Graphify: `.github/workflows/graphify.yml` runs on push to `integration`.
- Convex test deploy: `.github/workflows/convex-deploy-test.yml` runs on push to `integration` when `packages/backend/convex/**` changes. Test deployment name in that file: `first-duck-63`.
- Archify: UNKNOWN. Nothing in this repo triggers it.

## Auto-merge helper
After a merge, the next waiting PR branch would need an update so "require up to date" can pass. That helper is not in this change. Auto-merge stays OFF for factory runs. GitHub's `allow_auto_merge` flag was already true when this file was written. This change does not toggle it.

## Enforcement checklist
Mark each one `configured`, then `tested` once a real run has shown it working.
- [ ] Branch protection on the default branch: PRs only, required checks, review gate required
- [ ] Live environment requires owner approval
- [ ] Integration branch allows auto-merge only when checks and review pass — factory use is OFF until Tempo is proven
- [ ] Claude `.claude/settings.json` denies reading `.env*` and pushing to the default branch (`integration`) — rules are in the file; not tested
- [ ] The same denials for every other lane's agent (Cursor hooks, Codex sandbox and rules)
- [ ] Secret scanning on
- [ ] Spend caps on every paid provider key

## Attempts
A ticket gets 3 attempts in total, including review-fix rounds. No in-repo merge-fix counter was found, so nothing here excludes a merge-fix round from the 3. Whether something outside the repo excludes them: UNKNOWN.

<!-- TEMPLATE PUBLIC BEGIN -->
## Template v2 staged configuration
- Inheritance: public rules only; no personal layer.
- The managed AGENTS.md block contains the proposed public rules snapshot. Existing repository policy wins on conflict.
- Sync controller: disabled. No activation receipt, approval label, workflow or guard change is part of this PR.
- Full export installation at `.template/public` is proposed only; it is not installed by this three-file rule-adoption PR.
- Proposed export manifest SHA256: `7cc192a9e5b6b922ecb2863c6eb077567a47f8b4be1d31e712034b711881555f`.
- All existing pause conditions and checks remain in force. Guard installation and source-prefix/privacy adaptations require a subsequent owner-reviewed config PR.
- The original 01 four-gate definitions and any conflicting reviewer requirements remain UNKNOWN pending owner review.
<!-- TEMPLATE PUBLIC END -->
