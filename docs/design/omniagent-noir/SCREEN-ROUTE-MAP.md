# OmniAgent screen map: Noir design → repo routes (4 Dec 2026)

Verdict: the final design is the 9 Nov export in `Downloads\OmniAgent-All-Screens` (67 screens, each in a web and a mobile edition, plus `DESIGN.md`). Of the 67, **13 EXISTS**, **27 TICKETED-NEW** and **27 OPEN**. Seven screens are already built in the Noir look in the repo (`apps/web/app/(noir)/`). The first PR should be a foundation pass: one shared token file and a fix to the motion loops that break the 11-second rule. Those loops are in the export and in the screens already built.

Research was read-only. Repo: `Levidavidspublic/omniagent`, default branch `integration`, shallow clone at commit `590c8d7` (3 Dec 2026, "Build the offline InsForge backend slice (#311)").

## 0. Sources, and which one is final

| Source | Date | Role here |
|---|---|---|
| `Downloads\OmniAgent-All-Screens\` (`web\`, `mobile\`, `assets\`, `DESIGN.md`) | 9 Nov 21:05 | **Final export.** 67 docs × 2 editions + 2 index shells = 136 HTML. `open-design-shepherd-2026-11-08\BUILD-STATUS.md` says "OmniAgent: complete (67/67)" and lists this exact package (web\, mobile\, assets\, DESIGN.md). The shepherd's own `web\` and `mobile\` folders hold only `.artifact.json` stubs. Its `html\omniagent\S*.html` files are the earlier S-numbered working files, and the zips are older snapshots (8–9 Nov). |
| `Downloads\DESIGN-OMNIAGENT-2026-11-08\` (Noir pack) | 8 Nov | The design rules: `open-design-upload\DESIGN.md`, `RULES.md`, `tokens.css`, `DESIGN-SCHEMA.json` (21 screens), `PRD-OMNIAGENT-UI-2026-11-08.md` (S01–S22 + Gen 1 list). Where it disagrees with the export's DESIGN.md (9 Nov), the export wins. |
| `Downloads\screens-omniagent-2026-11-02\` | 2 Nov | 35 screen specs, each with its tickets (OAV2-xxxx), and 40 OPEN questions. Its visual-style answers are superseded by Noir. Its ticket mapping still holds. |
| Repo `integration` @ `590c8d7` | 3 Dec | The truth for routes, rules and commands. |
| `docs/backlog/BACKLOG-v2.md` on branch `docs/source-2026-11-01` | 1–3 Nov | Holds the OAV2 tickets the specs cite (432 tickets, a STATUS line on each). **This file is not on `integration`.** PR #159 was closed without merging. `docs/backlog/BACKLOG.md:4` on integration says "The full 450-ticket backlog stays local with the factory and is not committed." So "ticketed" below means a written OAV2 ticket or a GitHub issue exists. Few OAV2 tickets were ever filed as issues. |
| Issue #330 | 4 Dec | Sign-in decision: InsForge 6-digit email code on every app. |

S-numbers (Noir PRD and working files) map to O-numbers (export) like this: S01=O-01 · S02=O-02/03/04 · S03=O-05 · S04=O-06 · S04b=O-07 · S05=O-08 · S06=O-09 · S07=O-10 · S08=O-11 · S10=O-12 · S11=O-13 · S12=O-15/16 · S13=O-17 · S14=O-18 · S15=O-19 · S16/S18=O-20 · S17=O-21 · S19=O-22 · S20=O-23 · S20b=O-24 · S21=O-29 · S22=O-26 · S22b=O-27 · S22c=O-28 · S25=O-25.

## 1. Stack facts

**Web:** Next.js 15.5.7 App Router with React 19.2.3 (`apps/web/package.json:36-37`), Tailwind 4 (`apps/web/package.json:54`) and shadcn (`factory/SLOTS.md:43`: "Web UI: shadcn (`apps/web/components.json`), Tailwind v4"). Lint is Biome (`apps/web/package.json:10`: `"lint": "biome lint ."`). Typecheck is `tsc --noEmit` (`:14`).

**Mobile:** Expo ~53 with expo-router ~6.0.19 (`apps/mobile/package.json:38`) and NativeWind ^4.2.1 (`:44`, and `factory/SLOTS.md:44`). Lint is `biome check .` (`apps/mobile/package.json:12`).

**Landing:** a separate Next app, `apps/landing/`, with one placeholder page (`apps/landing/app/page.tsx`: "Static marketing placeholder").

**Shared packages:** there are none. `factory/SLOTS.md:41` says "`packages/core` and `packages/ui` are not in this repo." The only package is `packages/backend`, the retired Convex backend (`docs/DECISIONS.md:3`).

**Web routes** live in `apps/web/app/`:
- `(noir)/` has its **own root layout** (`apps/web/app/(noir)/layout.tsx`). It holds the Noir screens: `/` `/terms` `/privacy` `/cookies` `/waiting` `/plans` `/checkout`. Their components are in `apps/web/components/noir/<screen>/` and their helpers in `apps/web/lib/noir/`. `apps/web/components/noir/README.md` explains how each screen was converted.
- `(shell)/` is the old template layout (`apps/web/app/(shell)/layout.tsx`: shadcn, Navbar/Footer, `dir="rtl"`). It holds `/sign-in`, `/contact`, `/page1-3`, `/success` and the Firebase preview routes `/firebase`, `/firebase/chat`, `/firebase/finish`, `/firebase/infra`.
- `api/` holds checkout (card, crypto, status), waitlist, webhooks (nowpayments, whop), firebase/* and insforge/whoami.
- **Production gate:** `apps/web/lib/noir/surface.ts:25` and `:39`. In production only `COMING_SOON_PAGES` answer and every other path returns 404. **A new app route therefore shows on previews only** until #327 (invite-only beta, `OMNI_PRODUCTION_SURFACE`) lands. Don't add routes to `COMING_SOON_PAGES` in a screen PR.
- `apps/web/middleware.ts` handles language (`?lang=he`, `oa_lang` cookie) and the surface for Noir pages.

**Mobile routes** live in `apps/mobile/app/`: `(auth)/index.tsx`, `(auth)/sign-in.tsx`, `(auth)/sign-up.tsx`, `(auth)/paywall/index.tsx`, `(authenticated)/_layout.tsx`, `index.tsx`, `page1.tsx`, `page2.tsx`, `settings.tsx`, and `+not-found.tsx`. Everything is still the template.

**Theme and tokens:**
- No shared Noir token file exists. Each Noir screen redefines the same variables in its own CSS, for example `apps/web/components/noir/checkout/checkout.css:5-56` (`--bg #fbfaf7` … `--accent #a3445f`) and `landing.css:13-19` (`--paper`, `--rose`).
- Fonts: one Google Fonts link at `apps/web/app/(noir)/layout.tsx:15` (Instrument Serif, Frank Ruhl Libre, IBM Plex Sans Hebrew, IBM Plex Mono).
- Motion: `apps/web/components/noir/shared/effects.ts` plus the `*Effects.tsx` files.
- Paintings: `apps/web/public/noir/` (16 files).
- Template tokens (not Noir): `apps/web/app/globals.css`, a shadcn zinc `@theme`.
- Mobile: `apps/mobile/constants/Colors.ts` (template blue `#2f95dc`), `apps/mobile/global.css` and `tailwind.config.js`.
- Text direction: `apps/web/lib/noir/lang.ts`, `apps/mobile/lib/rtl.ts`.

**Commands** (`factory/SLOTS.md:50-58`):
- install: `pnpm install`
- lint: `pnpm lint`
- typecheck: `pnpm typecheck`
- build: `pnpm build`
- **test: UNKNOWN**
- e2e: `playwright test` in `e2e/preview`

CI installs with `pnpm install --frozen-lockfile` and runs tests with `pnpm -r --if-present test` (`.github/workflows/ci.yml:79`). No workspace package has a `test` script on integration (`factory/SLOTS.md:60`), so the `*.test.ts` files in `apps/web/lib/**` do not run in CI today. Issue #327 cites `pnpm test` on the #322 branch: UNKNOWN until #322 merges.

**Branch and merge rules:**
- Target `integration`. HARD_RULES.md:117: "Branch FROM `integration`. Merge INTO `integration` only." AGENTS.md:110: "a **draft** PR **into `integration`** (never `master`)".
- Branch name: AGENTS.md:49, "`t/<issue-number>-<short-slug>`".
- Scope: AGENTS.md:38, "SCOPE | the files you may touch: at most 3 files + 1 test". `scope-guard.yml` enforces this. So **one screen ≈ one ticket PR, and a 3–6-screen "small PR" is a batch branch** in the merge flow (AGENTS.md:132: "ticket PRs -> batch branch -> CodeRabbit on the batch -> integration (= preview) -> every 5 previews … promotion to production (master)").
- Merging: AGENTS.md:62 and HARD_RULES.md:118, "Agents may merge a PR when it is secure and every required check passes (CodeRabbit, CI), or when Amit explicitly says so." AGENTS.md:129: "CodeRabbit is the only PR reviewer." Never push to `master`, never use `--admin`, never merge a REVIEW ONLY PR (AGENTS.md:67).
- CI check names that must survive: HARD_RULES.md:125.
- Guarded files (`.github/**`, `scripts/factory/**`, AGENTS.md) need a `config` PR (AGENTS.md:130).
- **Factory paused:** AGENTS.md:8, "Factory runs are paused (`FACTORY_PAUSED=true`) … Configure only." Codex Cloud builds need the orchestrator's relayed approval (Amit's 1–2 Dec rule). Flagged, not decided here.
- **Open PR #322** (InsForge rebuild, OTP sign-in) changes `apps/web/app/(shell)/sign-in/*`, `components/auth/OtpAuthModal.tsx`, the mobile `(auth)` and `(authenticated)` layouts and `settings.tsx`. Any sign-in or settings screen PR must wait for it or stack on it.

## 2. Screen table (one row per design screen)

Design files: `web/O-xx-*.html` and `mobile/O-xx-*.html` in `Downloads\OmniAgent-All-Screens\`. Specs: `Downloads\screens-omniagent-2026-11-02\screens\`. OAV2 ids are in BACKLOG-v2 (see §0). `#n` is a GitHub issue.

| O | Design file(s) | Spec file + ticket id | Existing route file (web · mobile) | Status | Notes (data needed, conflicts) |
|---|---|---|---|---|---|
| 01 | O-01-landing | none (Noir PRD S01). Waitlist #92/#93 | `(noir)/page.tsx` → `components/noir/landing/LandingScreen.tsx` · none | EXISTS | Already Noir. Waitlist API. Motion loops break the 11 s rule: `landing.css:373` (46 s ticker), `:1046` grain 1.2 s, `:1113` bob 7 s, `:1171` Ken Burns 18 s, `:1223` shimmer 5 s. |
| 02 | O-02-terms | legal-terms.md · OAV2-0044/0044a/0047/0149, #99, #101 | `(noir)/terms/page.tsx` (LegalScreen) · `(auth)/paywall` links only | EXISTS | Already Noir. Draft legal text. `legal.css:228` chip-bob 7 s loop. |
| 03 | O-03-privacy | legal-privacy.md · OAV2-0044/0047/0149, #99, #101 | `(noir)/privacy/page.tsx` · — | EXISTS | Same component as 02. Privacy line "We never train on your chats." |
| 04 | O-04-cookies | legal-cookies.md · OAV2-0045 (open: draft approval), #100 | `(noir)/cookies/page.tsx` · — | EXISTS | Same component as 02. |
| 05 | O-05-sign-in | access-sign-in.md + access-sign-up.md · OAV2-0021a/0021b/0022/0141, #65/#66/#67/#62, #330 | `(shell)/sign-in/page.tsx` (#322 adds `SignInPanel.tsx`, `OtpAuthModal.tsx`) · `(auth)/sign-in.tsx`, `(auth)/sign-up.tsx` | EXISTS | **Conflict:** the design says "Magic links only" (export DESIGN.md §1). #330 (4 Dec) decides the InsForge 6-digit email code, and the newest source wins. Sign-in and sign-up are one email field (OAV2-0021a). Needs the 18+ consent box (#102), the beta-full state (#93) and an InsForge OTP session. Move the route to the Noir layout. |
| 06 | O-06-check-email | access-check-email.md · OAV2-0023, #330 | none (becomes the code step of the #322 OTP modal) · none | TICKETED-NEW | Under #330 this is "enter the 6-digit code", not "click the link". The copy needs rewriting (the ticket says magic link). Resend and wrong or expired code states. |
| 07 | O-07-auth-callback | access-link-callback.md · OAV2-0024b | `(shell)/firebase/finish/page.tsx` (Firebase link landing) · none | EXISTS | **Superseded by #330:** OTP has no link to land on. Don't build new work. The Firebase path stays until cutover (HARD_RULES.md:41). D1 conflict (OAV2-0024 "no approval" vs the owner console) is resolved by O-08/O-26: approval exists. |
| 08 | O-08-waiting | none (Noir PRD S05); beta seats #92 | `(noir)/waiting/page.tsx` (WaitingScreen) · none | EXISTS | Already Noir. Six states: `lib/noir/states.ts:5-11`. Loops: `waiting.css:235` and `:1304` Ken Burns, `:365` chipbob 7 s. |
| 09 | O-09-welcome | none (Noir PRD S06 "MVP (EXTRAPOLATED)") | none · none | OPEN | No ticket. |
| 10 | O-10-verify-age | none. Backend OAV2-0106/0106a (vendor OPEN), #31, #10 | none · none | OPEN | **Conflict:** HARD_RULES.md:61 (28 Nov) says "One gate … no second, separate age check". So O-10 and O-11 fold into one gate. Vendor UNKNOWN. |
| 11 | O-11-uncensored | none. OAV2-0121 (backend only) | none · none | OPEN | Same one-gate conflict as O-10. |
| 12 | O-12-app | (chat-main.md shell part) · OAV2-0074b; Noir PRD S10 | `(shell)/layout.tsx` (template shell) · `(authenticated)/_layout.tsx` | EXISTS | Reskin the shell: sidebar (new chat, history, settings), top bar (model, Council, Deep Research, turns). The mobile edition adds a 4-tab bar (Chat / Personas / Research / Settings). Needs the conversation list (`lib/threads/threadList.ts`). The template's `dir="rtl"` must follow the language. |
| 13 | O-13-chat | chat-main.md · OAV2-0067–0072, 0074/0074a/0074b, 0092, 0098, 0134, 0136–0140, 0118/0119; Gen 1 0166/0187/0188/0194/0197/0205/0214; #14, #95–#98 | `(shell)/firebase/chat/page.tsx` (Firebase preview chat) · `(authenticated)/index.tsx` (template home) | EXISTS | Data: conversations, streaming messages, model picker, turn meter, blocked or error states (`lib/chatView/turnStatus.ts`, `lib/insforge/work-chat.ts`). **Conflict:** the export's "Blocked: a code" and self-harm wording vs HARD_RULES.md:49-57 (28 Nov). Only CSAM blocks. Crisis routing never refuses. Flagging never blocks a reply. D2: persona mode names are OPEN. |
| 14 | O-14-chat-source | chat-source-card.md · OAV2-0073 | none (dialog on /chat) · none | TICKETED-NEW | Route conflict: export `/chat/source` vs the ticket's dialog. C7 (dialog, panel or sheet) is OPEN. Needs the citations data. |
| 15 | O-15-research | research-library.md · OAV2-0089 (backend 0086a) | none · none | TICKETED-NEW | Data: report list. E2 empty hint is OPEN. Deep Research tools are needs-amit (#19, #45). |
| 16 | O-16-research-report | research-report.md · OAV2-0090 | none · none | TICKETED-NEW | Route conflict: export `/research/report` vs ticket `/research/[reportId]`. The ticket builds only the step timeline (B8: report body OPEN). |
| 17 | O-17-council | none (Noir PRD S13 stretch) · OAV2-0091 (backend) + OAV2-0092 CouncilToggle | none · none | TICKETED-NEW | The ticket is a **toggle on /chat**. The export draws a `/council` page, so treat it as a chat mode. Council members per plan: OAV2-0259 OPEN. |
| 18 | O-18-discover | personas-discover.md · OAV2-0079, 0150 | none · none | TICKETED-NEW | Data: persona catalogue (`lib/personas/catalog.ts`, `repository.ts`). Adult personas sit behind `adult_ok` (HARD_RULES.md:61). B3: where a card leads is OPEN. D5: the Hebrew word for "Companion". |
| 19 | O-19-personas-companion | personas-soul.md · OAV2-0085 (SOUL cap waits on decision OAV2-0310), 0151 | none · none | TICKETED-NEW | The export puts the persona detail and the SOUL.md editor on one page. Route conflict: `/personas/companion` vs `/personas/soul`. The SOUL character limit is UNKNOWN. The Companion portrait is still a stand-in (BUILD-STATUS). |
| 20 | O-20-chat-memory | personas-memory.md · OAV2-0084, 0150; #2 | none · none | TICKETED-NEW | Route conflict: `/chat/memory` vs `/personas/memory`. C5: how the panel opens is OPEN. Data: memory notes (`lib/memory/notes.ts`). Forget-one, forget-all and export. |
| 21 | O-21-voice | none. Backend OAV2-0093/0094, 0095 (provider OPEN); #8, #40 | none · none | OPEN | No screen ticket (spec B4). Dark-sheet variant per export §3. |
| 22 | O-22-settings | account-settings.md + account-delete-dialog.md · OAV2-0124, 0125, 0148 (Gen 1 row 0211) | none on web · `(authenticated)/settings.tsx` | EXISTS | The mobile route exists (#322 changes it). The web route is new. Data: email, sign out, delete account (owner-only and honest result, per DECISIONS.md:3). Theme toggle tickets OAV2-0113/0113a/0113b conflict with the export (no app dark theme). |
| 23 | O-23-plans | plans-picker.md · OAV2-0110 (prices 0102, trial 0103) | `(noir)/plans/page.tsx` (PlansScreen) · `(auth)/paywall/index.tsx` (RevenueCat template) | EXISTS | Already Noir. States `lib/noir/states.ts:82`. Prices OPEN except the $1 trial. **Conflict:** OAV2-0103 says "3 days"; the export, the Noir pack and `components/noir/README.md` say 10 days, so 10 days wins. Mobile paywall: HARD_RULES.md:37 and §6 say no store billing (PWA is the billing surface). Loop: `plans.css:692`. |
| 24 | O-24-checkout | none (Noir PRD S20b); payments #194, PRs #316/#317 | `(noir)/checkout/page.tsx` (CheckoutScreen) · none | EXISTS | Already Noir. States `lib/noir/states.ts:46-53`. Whop stays (#330). Loop: `checkout.css:682`. |
| 25 | O-25-404 | none (spec B7: no ticket) | none on web · `+not-found.tsx` | OPEN | A mobile template route exists, but there is no ticket. |
| 26 | O-26-admin | admin-approve.md · OAV2-0126, 0126a (backend 0099) | none · none | TICKETED-NEW | Route conflict: `/admin` vs `/admin/approve`. Owner-only. Non-owners see "Access denied." Data: pending accounts and seats (30). |
| 27 | O-27-admin-grants | admin-grants.md · OAV2-0127 (backend contract OPEN; F6 OAV2-0100) | none · none | TICKETED-NEW | The UI is buildable as a preview. The grant backend is OPEN. |
| 28 | O-28-admin-blocks | admin-blocks.md · OAV2-0128 (backend 0101) | none · none | TICKETED-NEW | Coarse codes only. E5 labels OPEN. **Conflict:** after 28 Nov these are flag events, not blocks (HARD_RULES.md:56). |
| 29 | O-29-settings-api | none (Noir PRD S21). Backend OAV2-0179a–e | none · none | OPEN | Spec B5: no screen ticket. |
| 30 | O-30-api | none | none · none | OPEN | Placeholder page. No ticket. |
| 31 | O-31-studio | personas-studio.md · OAV2-0162, 0163, 0185, 0183 | none · mobile shell listed in the spec | TICKETED-NEW | Gen 1. C6: one column or two is OPEN. Adult brief needs `adult_ok`. |
| 32 | O-32-chat-table | chat-group.md · OAV2-0168, 0190 (backend 0167) | none · — | TICKETED-NEW | Gen 1. The route is not named in the tickets (C1). The export uses `/chat/table`. |
| 33 | O-33-photos | media-photos.md · OAV2-0170, 0191, 0192 | none · — | TICKETED-NEW | Gen 1. C2: the media-settings location is OPEN. Images on Z-Image-Turbo (#12). |
| 34 | O-34-video | media-video-clip.md · OAV2-0193 | none · — | TICKETED-NEW | Gen 1. Shows the price first. |
| 35 | O-35-drama | dramas-player.md · OAV2-0176 | none · — | TICKETED-NEW | Gen 1. Drama format needs-amit (#30). |
| 36 | O-36-drama-new | dramas-author.md · OAV2-0203 (open) | none · — | TICKETED-NEW | The ticket waits on the beat-model decision. #4. |
| 37 | O-37-notebooks | notebooks.md · OAV2-0206 | none · — | TICKETED-NEW | Gen 1. Dropzone for files. |
| 38 | O-38-capabilities | abilities-capabilities.md · OAV2-0196 | none · — | TICKETED-NEW | Gen 1. |
| 39 | O-39-settings-providers | account-settings.md (provider row) · OAV2-0211 (open, inherits OAV2-0181) | none · — | TICKETED-NEW | The ticket puts a row on `/settings`; the export draws its own page. The first provider is OPEN. |
| 40 | O-40-creators | account-creator-dashboard.md · OAV2-0212 (backend 0182a–d) | none · — | TICKETED-NEW | The plan the 3 free months give is OPEN (OAV2-0309). |
| 41 | O-41-live | media-live-video-call.md · OAV2-0218, 0229 | none · — | TICKETED-NEW | Later. Avatar vendor #37. |
| 42 | O-42-renders | media-render-queue.md · OAV2-0233 | none · — | TICKETED-NEW | Later. |
| 43 | O-43-provenance | media-provenance.md · OAV2-0235 | none · — | TICKETED-NEW | Later. C4 placement OPEN. C2PA (Spice S2 gate). |
| 44 | O-44-report | media-report-dialog.md · OAV2-0236 | none · — | TICKETED-NEW | Later. Take It Down dialog. E5 reason labels OPEN. |
| 45 | O-45-dramas | dramas-marketplace.md · OAV2-0223 | none · — | TICKETED-NEW | Later. |
| 46 | O-46-comics | dramas-graphic-novel-reader.md · OAV2-0244 | none · — | TICKETED-NEW | Later. The export's DESIGN.md §5 says "No page-turn animation"; the ticket says "page turn". The newest source (no animation) wins. |
| 47 | O-47-home | none | `apps/landing/app/page.tsx` (placeholder) · — | OPEN | A route exists, but there is no ticket. Undecided: the full home goes in apps/landing or in web `/home`. |
| 48 | O-48-pricing | none | none · — | OPEN | No ticket. Same plan facts as O-23. No competitor prices. |
| 49 | O-49-compare | none | none · — | OPEN | Competitor columns are illustrative only. |
| 50 | O-50-about | none | none · — | OPEN | |
| 51 | O-51-faq | none | none · — | OPEN | |
| 52 | O-52-changelog | none | none · — | OPEN | |
| 53 | O-53-trust | none | none · — | OPEN | The copy must follow the 28 Nov content line (HARD_RULES.md:49-57), not the export's §7 "hard lines". |
| 54 | O-54-for-creators | none (backend OAV2-0182*) | none · — | OPEN | Marketing page. No screen ticket. |
| 55 | O-55-contact | none | `(shell)/contact/page.tsx` (template) · — | OPEN | A template route exists, but there is no ticket. |
| 56 | O-56-dashboard | none | none · — | OPEN | |
| 57 | O-57-usage | none (OAV2-0136 TurnUsage is a chat-header component) | none · — | OPEN | The turn cap value and period are OPEN (D3). |
| 58 | O-58-settings-security | none | none · — | OPEN | Sessions list. The delete dialog belongs to O-22. |
| 59 | O-59-checkout-failed | none (state of S20b) | `(noir)/checkout/page.tsx` states `expired` / `underpaid` / `processor-down` | EXISTS | Already reachable as checkout states. The export's single "failed" page maps to these three. |
| 60 | O-60-upgrade | none | none · — | OPEN | Not one of the plans states (`states.ts:82`). |
| 61 | O-61-trial-ending | none | none · — | OPEN | Unused trial days on upgrade is OPEN (export §7). |
| 62 | O-62-admin-overview | none | none · — | OPEN | |
| 63 | O-63-admin-seats-demo-seat | none (backend OAV2-0099 lists accounts) | none · — | OPEN | |
| 64 | O-64-500 | none | none · — | OPEN | Would be a Next `error.tsx` / `global-error.tsx`. |
| 65 | O-65-offline | none (OAV2-0074a OfflineBanner is a banner, not a page) | none · — | OPEN | D4: offline wording is OPEN. |
| 66 | O-66-maintenance | none | none · — | OPEN | |
| 67 | O-67-rate-limited | none (backend OAV2-0256 is the API limit) | none · — | OPEN | Countdown: the export's §5 says "no countdown seconds". |

Template routes with no design screen, to be archived by OAV2-0002a/0002d and #157/#162 (not this work): web `(shell)/page1-3`, `/success`, `app/_to_delete/*`; mobile `(authenticated)/page1.tsx`, `page2.tsx`.

## 3. Duplicates and variants (same screen)

- **Every screen exists twice.** `web/O-xx` and `mobile/O-xx` are the same document. The mobile file adds a phone style block and the 4-tab bar (Chat / Personas / Research / Settings). That makes 67 screens, not 134. Build from the web file and take the phone rules from the mobile file, as the existing Noir screens did (`components/noir/README.md`, "one block at the end with the phone rules from the mobile edition").
- **Legal:** O-02, O-03 and O-04 are one `LegalScreen` (S02 `?page=`).
- **Sign-in:** O-05 and spec `access-sign-up.md` are one screen (sign-in = sign-up, OAV2-0021a). O-06 becomes the code step of O-05 under #330. O-07 is a link-flow state that #330 drops.
- **Waiting:** O-08 is one route with six states (`waiting, seats-full, approved, paid-trial, payment-pending, payment-failed`).
- **Money:** O-24 and O-59 are one `/checkout` route with states. O-23, O-60 and O-61 are the billing-state family of S20 ("eight billing states"). O-48 (marketing pricing) carries the same plan facts as O-23.
- **Chat shell:** O-12 shell, O-13 thread, and the parts that sit inside it: O-14 source card (dialog), O-20 memory (panel), O-17 council (toggle or mode) and O-21 voice (mode, dark sheet).
- **Personas:** O-19 is the persona detail and SOUL editor together (spec `personas-soul.md`).
- **Owner console:** O-26, O-27, O-28, O-62 and O-63 are one console with tabs (the export copies the S22 shell for each).
- **Settings family:** O-22 plus O-29 (API), O-39 (providers) and O-58 (security). One settings layout with sub-pages. `account-delete-dialog.md` sits inside O-22.
- **System states:** O-25 (404), O-64 (500), O-65 (offline), O-66 (maintenance) and O-67 (rate limited) are one template (`not-found.tsx` / `error.tsx`).
- **Gate:** O-10 and O-11 are one gate (HARD_RULES.md:61).
- **Two fronts:** O-01 is the coming soon page at `/`; O-47 is the full marketing home. O-54 (marketing) pairs with O-40 (app dashboard).
- **Drama family:** O-35 player, O-36 author and O-45 marketplace. O-46 comic reader is separate.
- Inside every doc: `?state=` variants and `?lang=he` (a real direction flip). These are states, not screens.

## 4. Proposed PR order

Each line below is **one batch** (AGENTS.md:132): 3–6 screen tickets. Each ticket is its own `t/<issue>-<slug>` PR within the 3-files-plus-1-test scope. Ticket PRs go to a batch branch, CodeRabbit reviews the batch, and the batch merges into `integration`. OPEN screens are excluded until a ticket exists.

**Read for every batch:**
- `docs/design/omniagent-noir/DESIGN.md` (the export's DESIGN.md)
- `RULES.md`
- `tokens.css`
- `components/noir/README.md` (the conversion method)
- the screen's `export/web/O-xx.html` and its spec

**Noir only.** Never import Tempo files, tokens or class names (`tp-*`, washi, ukiyo-e glass). The repo has none today (grep across `apps/web` came back clean). Keep Noir CSS inside the `(noir)` group and its own root layout.

| # | Batch | Screens | Must read | Waits on |
|---|---|---|---|---|
| B0 | Design docs into the repo (docs PR, no code) | — | (the files in the list below) | nothing |
| B1 | **Foundation:** a shared Noir tokens file (for example `components/noir/shared/tokens.css`) replacing the copied `:root` blocks; fonts stay at `(noir)/layout.tsx:15`; shared surfaces (paper print treatment, sheet, plate, card, pills); a **motion rule module**. Apply it to the built screens. | O-01, O-02/03/04, O-08 | export DESIGN.md §2, §3, §5; Noir pack `tokens.css`, `RULES.md` §motion; the 11-second rule below | B0 |
| B2 | Money screens pass: align with the final export and the shared tokens, remove loops | O-23, O-24, O-59 | O-23/O-24/O-59 HTML, `plans-picker.md`, `lib/noir/states.ts` | B1 |
| B3 | Sign-in on InsForge OTP, in Noir (web + mobile) | O-05, O-06 (code step), mobile `(auth)/sign-in`, `sign-up` | O-05/O-06 web + mobile HTML, `access-sign-in.md`, `access-sign-up.md`, `access-check-email.md`, #330 | **#322 merged**; #65/#66/#68 rewritten for OTP; HARD_RULES.md:7/:83 synced |
| B4 | App shell and chat | O-12, O-13, O-14 (+ mobile `(authenticated)/_layout`, `index`) | `chat-main.md`, `chat-source-card.md`, O-12/13/14 HTML | B1, B3; InsForge chat data |
| B5 | Settings | O-22 web (new) + mobile reskin, delete-account dialog | `account-settings.md`, `account-delete-dialog.md`, O-22 HTML | B3 (#322 changes `settings.tsx`) |
| B6 | Owner console | O-26, O-27, O-28 | `admin-approve.md`, `admin-grants.md`, `admin-blocks.md`, O-26/27/28 HTML | B4 shell; route decision `/admin` vs `/admin/approve` |
| B7 | Research and council | O-15, O-16, O-17 (as a chat toggle) | `research-library.md`, `research-report.md`, O-15/16/17 HTML | B4 |
| B8 | Personas | O-18, O-19, O-20 | `personas-discover.md`, `personas-soul.md`, `personas-memory.md`, O-18/19/20 HTML | B4; `adult_ok` gate |
| B9 | Gen 1, create | O-31, O-32, O-38 | `personas-studio.md`, `chat-group.md`, `abilities-capabilities.md` | B8 |
| B10 | Gen 1, media | O-33, O-34, O-37 | `media-photos.md`, `media-video-clip.md`, `notebooks.md` | B4 |
| B11 | Gen 1, drama and creators | O-35, O-36, O-40 | `dramas-player.md`, `dramas-author.md`, `account-creator-dashboard.md` | OAV2-0203 and OAV2-0309 decisions |
| B12 | Later, media safety | O-41, O-42, O-43, O-44 | `media-live-video-call.md`, `media-render-queue.md`, `media-provenance.md`, `media-report-dialog.md` | Spice S2 gate (HARD_RULES.md:71) |
| B13 | Later, market | O-45, O-46, O-39 | `dramas-marketplace.md`, `dramas-graphic-novel-reader.md`, `account-settings.md` | OAV2-0211 provider decision |

**Motion rule for B1** (Amit's standing rule beats the export's DESIGN.md §5): no animation loops a steady beat under 11 seconds, and animations play once and settle.
- Remove or make play-once: shimmer 1.2 s / 5 s, breathe 4.6 s, chip-bob 7 s, blink 1.2 s, spin 0.8 s, grain 1.2 s.
- Ken Burns 18 s should run **once** (`forwards`), not `infinite alternate`.
- Word-drift 26 s and the 46 s ticker are over 11 s but still loop forever. The "play once and settle" half of the rule says they should stop. Recommendation: run once.
- Loading states: static "Loading." text or a single progress fill, never a spinner loop.
- Keep `prefers-reduced-motion` stopping everything (export §5).
- Counts: in the export all 67 web docs carry at least one `infinite` animation (53× Ken Burns, 42× shimmer 1.2 s, 42× breathe 4.6 s, 9× chip-bob 7 s, 7× blink, 6× spin). In the repo, see the lines quoted in rows 01, 02, 08, 23 and 24.

**Design files to commit** (B0, path `docs/design/omniagent-noir/`, about 0.4 MB plus HTML as needed):
- `DESIGN.md`: the export's (10 KB). This is the rule book `components/noir/README.md` says is "not in this repo".
- `tokens.css` (2.8 KB), `RULES.md` (7 KB), `PRD-OMNIAGENT-UI-2026-11-08.md` (15 KB), `DESIGN-SCHEMA.json` (30 KB), all from the Noir pack's `open-design-upload\` and its root.
- `specs/`: the 35 files from `screens-omniagent-2026-11-02\screens\`, plus `00-SCREEN-MAP.md`, `OPEN-QUESTIONS.md` and `01-DESIGN-SYSTEM-BRIEF.md` (216 KB). Add a README line saying their visual-style answers (Broadsheet green, lime, Atkinson) are superseded by Noir.
- `export/web/O-xx-*.html`: commit **per batch, only the screens that batch builds**. Each file is under 180 KB, and all 67 together are 3.5 MB. Add `export/mobile/O-xx-*.html` only for screens with a mobile route (O-05, O-12, O-13, O-22). The HTML links `../assets/painting-*`. Paintings go to `apps/web/public/noir/` instead: 16 are already there, and 10 are missing (card-catalogue, cold-coffee, courier, empty-board, envelope, filing-cabinet, library-stacks, radio-dials, switchboard, ticket-booth), each under 600 KB. Add them in the batch that first uses them.
- This screen map (`SCREEN-MAP.md`).
- **Skip:**
  - the shepherd folder (working files, prompts, logs, zips of about 6.8 MB each)
  - `omniagent-all-screens.html` (33.7 MB, inlined)
  - `omniagent-site\index.html` (3.2 MB)
  - all PNG screenshots and painting sheets
  - `product-docs\` (the repo has its own docs)
  - `LESSONS-FROM-TEMPO.md` and anything Tempo, to keep the two looks apart
  - `examples\` and `open-design\` (duplicates of the upload set)
  - `generated-raw\`

**Conflicts, newest wins (each one listed):**
1. **Sign-in:** magic link only (export DESIGN.md §1; HARD_RULES.md:7, :83; Noir RULES) vs the InsForge 6-digit email code (#330, 4 Dec). **#330 wins.** O-06 becomes code entry. O-07 is dropped from new work. Mobile sign-in, which was OPEN in the 2 Nov spec (OAV2-0031, #68), is now decided.
2. **Motion:** the export's §5 and the Noir pack (Ken Burns 18 s, ticker 46 s, plus sub-11 s loops) vs Amit's standing rule. **The standing rule wins.** See B1.
3. **Visual style:** 2 Nov A2/A4 (Broadsheet `#1E5C46`, lime, Atkinson Hyperlegible) and the template's shadcn zinc `globals.css` vs Noir (8–9 Nov: paper `#fbfaf7`, rose `#a3445f`, Instrument Serif, IBM Plex Sans Hebrew, Frank Ruhl Libre). **Noir wins.**
4. **Dark mode:** the Noir pack's DESIGN.md (8 Nov), "Night edition (EXTRAPOLATED)", and the theme-toggle tickets OAV2-0113/0113a/0113b vs the export (9 Nov): a dark sheet only for voice and late-night states, with paper tokens untouched. **The export wins.** The theme-toggle tickets need a ticket-sync note.
5. **Routes:** export vs ticket routes. `/admin` vs `/admin/approve` (OAV2-0126a). `/chat/memory` vs `/personas/memory`. `/personas/companion` vs `/personas/soul`. `/research/report` vs `/research/[reportId]`. `/council` page vs a CouncilToggle on /chat. `/settings/providers` vs a row on /settings. `/chat/source` vs a dialog. By date the export is newer, but the tickets are the build contract. **Needs a decision.** Recommendation: use ticket routes where a ticket names one and the export's routes where tickets are silent (spec C1).
6. **Trial length:** OAV2-0103 says "$1 trial (3 days)" vs the export's §7 and the repo README: "$1 buys ten days". **Ten days wins.**
7. **Age gate:** the export's separate O-10 and O-11 vs HARD_RULES.md:61 (28 Nov), one gate for age, payment and KYC. **HARD_RULES wins.**
8. **Content line:** the export's §6–7 ("Blocked: a code", hard lines including real people and weapons) and the 2 Nov specs (CSAM + self-harm hard blocks, #82) vs HARD_RULES.md:49-57 (28 Nov): only CSAM blocks, crisis routing never refuses, flagging never blocks a reply. **HARD_RULES wins.** This affects O-13, O-28 and O-53 copy.
9. **Approval step:** OAV2-0024 ("no approval") vs the owner console approving accounts (D1). The Noir PRD S05 and the built `/waiting` keep approval. **Approval exists.**
10. **Page turn:** OAV2-0244 vs the export's §5 "No page-turn animation". **No animation wins.**
11. **Mobile scope:** the 2 Nov spec (a thin mobile shell for a subset of screens) vs the export (a mobile edition of all 67). The look follows the export. One app or two (OAV2-0267/0294) is still OPEN.
12. **Mobile billing:** the template's RevenueCat `(auth)/paywall` vs HARD_RULES.md:37 (no store submission) and §6 (PWA is the billing surface). **HARD_RULES wins.**
13. **Ticket store:** the specs cite BACKLOG-v2, which is not on `integration` (PR #159 closed unmerged; `docs/backlog/BACKLOG.md:4`). The GitHub default branch is law, so each TICKETED-NEW screen needs its OAV2 ticket filed as an issue before Codex builds it.

## 5. Counts

| Status | Count | Screens |
|---|---|---|
| EXISTS | 13 | O-01, 02, 03, 04, 05, 07, 08, 12, 13, 22, 23, 24, 59 |
| TICKETED-NEW | 27 | O-06, 14, 15, 16, 17, 18, 19, 20, 26, 27, 28, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46 |
| OPEN | 27 | listed below |
| **Total** | **67** | (× 2 editions = 134 HTML + 2 index shells = 136 files) |

Of the 13 EXISTS: 7 are already Noir (O-01, 02, 03, 04, 08, 23, 24) and O-59 is states of the Noir `/checkout`. Four are template or Firebase routes to reskin (O-05, O-12, O-13, O-22 mobile). O-07 is EXISTS but superseded by #330.

**OPEN screens (no backing ticket; don't build):**
- O-09 Welcome, O-10 Verify age, O-11 Uncensored gate, O-21 Voice
- O-25 Not found (a mobile template route exists)
- O-29 API keys, O-30 API placeholder
- O-47 Home (an apps/landing placeholder exists)
- O-48 Pricing, O-49 Compare, O-50 About, O-51 FAQ, O-52 Changelog, O-53 Trust, O-54 For creators
- O-55 Contact (a template route exists)
- O-56 Dashboard, O-57 Usage, O-58 Security and sessions
- O-60 Upgrade required, O-61 Trial ending
- O-62 Owner overview, O-63 Seat detail
- O-64 Server error, O-65 Offline, O-66 Maintenance, O-67 Rate limited

UNKNOWN:
- the repo test command on integration
- whether Codex Cloud may build while `FACTORY_PAUSED=true`
- the SOUL.md character cap
- the age vendor
- turn-cap values
- the first linked provider
- which plan the creator grant gives
