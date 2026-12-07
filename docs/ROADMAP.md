# OmniAgent: 06 Roadmap

> **Version:** six-document set, 3 Oct 2026. Built from factory-v2 `06-ROADMAP.md` (20 Sep + 30 Sep update), the final factory plan (3 Oct 15:44), Amit's decisions of 1 to 3 Oct, and the open tickets.
> **Marks:** **UNKNOWN** = the sources do not say. **(EXTRAPOLATED)** = a fill by the doc writer, not a decision by Amit.
> **Replaces** the stage table in `docs/ROADMAP.md` (16 Sep), which still names TestFlight and an older plan.
> Set: [00 Index](00-INDEX.md) · [01 PRD](01-PRD.md) · [02 TRD](02-TRD.md) · [03 App flow](03-APP-FLOW.md) · [04 UI brief](04-UI-BRIEF.md) · [05 Backend schema](05-BACKEND-SCHEMA.md) · **06 Roadmap**

## 1. Where things stand (3 Oct 2026)

- **Unparked** on 2 Oct; built through tickets only. The v2 "phase zero" unpark condition U1 is met.
- **Product code is paused** until the factory gates pass (§2). Tickets stay `triaged`; nobody adds `ready` before then.
- Done on `integration`: the dispatch router (#105, Bun-only).
- Preview audit (3 Oct): 2 things work (Convex Auth HTTP/JWKS, `getCurrentUser`), 6 are placeholders or mocks, 6 are broken (sign-in redirect 404 and five `users.ts` functions), 5 are missing (sign-in routes, magic link, chat, Spice, beta cap).
- The Claude lane fails in this repo (run 37117378571). Waiting on Amit (the repo's Claude secret).

## 2. Factory gates (plan, 3 Oct): automations switch on only when all three hold

| # | Gate | State |
|---|---|---|
| G1 | The repo has moved from `Division6066` to the `Levidavidspublic` org, and CI, preview and rulesets still work | not yet (plan step 1) |
| G2 | `docs/` and the wiki hold this six-document set | this PR + the wiki push (plan step 3) |
| G3 | Every open ticket rewritten to the 11-field standard with Graphify (`graphifyy`) | not yet (plan step 4) |

Then: re-run the lane tests (Claude on #106), a proof test (a failing PR is blocked, a passing one merges), then the dispatcher, Bugbot as required reviewer and auto-merge into `integration`.

## 3. Weekend V1 path (ticket chain)

The order follows ticket dependencies. Ticket numbers are GitHub issues in this repo.

| Stage | Tickets | Goal | Exit check |
|---|---|---|---|
| A. Bun and real CI | #109 umbrella: #90 → #83 → #84 → #85 → #69 → #86 to #89 → #110 → #111; #70 secret scan; #71 to #73 gates | Bun only; required checks run real work instead of echo stubs | `bun install --frozen-lockfile` and every required check pass on a PR |
| B. Fix `users.ts` | #106 (F1) → #107 (F3); #108 (F2) on hold | no PII leak, no IDOR, delete works | the tests in each ticket pass; the audit rows turn green |
| C. Magic link | #65 → #66 → #67; #68 mobile (needs Amit); #62 proof; #61 Playwright harness | B1: magic link on preview | Playwright signs up with a test inbox and lands signed in (#62) |
| D. Beta cap | #92 → #93 | B5: 30 testers | `betaGate` tests pass; the form shows "beta is full" (#93 e2e) |
| E. Legal | #99 → #100 → #101 → #102 | B5: Terms, Privacy, Cookies EN+HE; 18+ checkbox | e2e: pages open signed out, checkbox required |
| F. Chat | #82 safety → #95 provider → #96 tables → #97 streaming → #14 page | B3, B4: chat streams, survives reload, hard blocks hold | e2e: send, stream, reload, still there; safety tests block with 0 model calls |
| G. Spice | #98 | Spice on, no off flag | persona tests pass (order, blocks still win) |
| H. Deploy to preview | #91 (deploy to `first-duck-63` on push) | B2 | JWKS 200; preview runs the merged code |
| I. Live | — | B6 | Amit's OK only. No agent merges to `master` |

#94 (SCREENS inventory) feeds the UI work. #63 Turnstile is next week.

## 4. Next week (from the 3 Oct note)

- Open sign-ups; Amit approves each new account by email.
- Turnstile before a link is sent (#63). Phone sign-in.
- Repo move to `Levidavidspublic`, org secrets, Vercel Pro (plan steps 1 and 2).
- Dispatcher on GitHub's own inference / gh-aw Copilot (plan step 5). Bugbot findings block merges (step 6).
- CodeRabbit and Twin researched.
- Autonomous building seven days a week; no configuration work on Friday or Saturday.

## 5. V1 after the weekend (v2 phases 1 to 4, still the target)

| v2 phase | Goal | State |
|---|---|---|
| 1. Shells on the mock adapter | both parts' click-paths as SFW front ends | not started. The repo has no mock adapter (`DATA_ADAPTER=mock`); whether it is still wanted is **UNKNOWN** |
| 2. Real backend: sign-in, gate, chat that persists | invited user's chat survives a reload with a real reply | covered by stages C, D, F above |
| 3. Characters, memory, cap, blocklist | each part does its V1 job safely | blocklist = #82. Characters, `MemoryPort` and the turn cap have no ticket: **UNKNOWN** timing |
| 4. Sideloaded builds and tester hand-off | V1 on testers' phones and browsers, nothing advertised | APK via EAS `preview`. iOS only if Amit accepts EAS internal distribution: **UNKNOWN** |

## 6. Conditions before anything paid or public

| # | Condition | State |
|---|---|---|
| P1 | Age-assurance vendor chosen, with a per-check price. Spice is on at V1 with an 18+ checkbox only, so this is needed before a paid or public launch | **UNKNOWN** |
| P2 | Legal entity and KYC | **UNKNOWN** |
| P3 | Adult-tolerant merchant of record, with a rate in writing | **UNKNOWN** |
| P4 | Pricing per tier against unit economics | **UNKNOWN** |
| P5 | A lawyer reviews the EN/HE legal drafts and the abliterated-lane consent gate | not started |
| P6 | Encryption design (RAM-only, at rest, attestation) researched and attacked | research pending |

## 7. After V1 (not ordered)

- **V2:** connectors through Executor.
- **Spice part:** images, voice, voice with avatar, character-sends-video, dramas, credits ledger, `adult_ok` path, C2PA + watermark, Take It Down queue, reporting and preservation, group chat, live video, graphic novel; GenSpark/Manus-style agent abilities for the companion (Gen 1 or later: **UNKNOWN**).
- **Work part:** Deep Research, notebooks, tier ladder and checkout, more provider lanes, eval harness, abliterated lane behind its gate, API as a second meter.
- **Both:** payments, E2EE memory synced across devices (Gen 2+), a memory engine.

Safety items tied to media (C2PA, Take It Down, preservation) land in the same phase as the first media feature, never after it.

## 8. Cadence and rules

- `integration` → preview → `master`. Agents merge into `integration` when every machine check passes. Only Amit deploys live.
- Code models: mid-tier only (Sonnet 5 / 5.5, Grok non-Fast, GPT-5.6 Terra, GPT-6 Luna). A ticket's MODEL says "code model" or "runtime model". Note: some tickets (for example #98) still list Grok "Fast" variants; the ticket rewrite (G3) should align them (EXTRAPOLATED reading of the rule).
- Lanes: Cursor = front end; Claude Code = backend, sign-in, tests; Codex = CI, docs, refactors (ChatGPT subscription only).
- Tickets: 11 fields, at most 3 files + 1 test. A ticket that fails more than three times stops; its dependents pause.
- Bun only. Secrets by NAME only.
- Whether the v2 limits (three loops a day, one 18:00 live window) still apply: **UNKNOWN**.

## 9. Sources

- factory-v2 `06-ROADMAP.md` (20 Sep, update 30 Sep).
- `plan-v4/PLAN-FINAL.md` (Amit, 3 Oct 15:44).
- Basic Memory "Weekend factory plan 2026-10-02", "Weekend goals 2026-10-02", "Next week — factory decisions and research 2026-10-03", "Factory merge and deploy policy".
- `STATUS-2026-10-03.md` §3 (audit); issues listed above.
