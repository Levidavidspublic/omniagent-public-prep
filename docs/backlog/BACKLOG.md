# OmniAgent — Loop Backlog (next batches only)

Updated 1 Nov 2026. This file holds only the next loop batches (file 12 §2.5 ladder: 3 → 5 → 15 → 10).
The full 450-ticket backlog stays local with the factory and is not committed.
The previous backlog is archived at `docs/backlog/archive/BACKLOG-before-2026-11-01.md`.
Every 5 loops the remaining tickets are re-checked against the code before the next batch opens.

## Rules for every ticket here
- Package manager is **pnpm@10.26.2** until the Bun migration (#109) lands. DONE commands use pnpm.
- No ticket here touches a protected path (`convex/schema.ts`, `convex/auth*`, `.github/**`, `.env`).
  Tickets that do are held for Amit and are not in a loop batch.
- Archive, never delete: removed template code moves to `archive/` (outside the build), it is not deleted.
- Every ticket names SCOPE, MUTATES, DONE, EVIDENCE (at least one test) and its numbers with a source.

## Already-tracked work (generated tickets mapped to existing issues, not re-filed)
| Generated ticket | Existing issue |
|---|---|
| OA-0001 Bun runtime pin (use bun 1.3.9, Tempo's version, not 1.2.0) | #83 (umbrella #109) |
| OA-0007 | #61 |
| OA-0010, OA-0011, OA-0012, OA-0014 | #106 |
| OA-0013 | #107 |
| OA-0018, OA-0019, OA-0020 | #150, #151, #152 |

## Held for Amit (protected paths, not loop work)
OA-0002–OA-0006, OA-0008, OA-0009, OA-0017, OA-0037–OA-0039 (CI, schema, auth, env).

---

## Loop 1 (3 tickets)

### OA-0005a — Unit test runner: Vitest + convex-test in packages/backend
- Why: CI runs `pnpm -r --if-present test`, but no package defines `test`, so no unit test runs today. Every later ticket needs a runner.
- SCOPE: `packages/backend/`
- MUTATES: `packages/backend/package.json` (add `test` script, devDeps `vitest`, `convex-test`, `@edge-runtime/vm`), `packages/backend/vitest.config.ts`, `packages/backend/convex/lib/smoke.test.ts`.
- Steps:
  1. Add devDeps and `"test": "vitest run"`.
  2. Add `vitest.config.ts` with `environment: "edge-runtime"` and `server.deps.inline: ["convex-test"]` (convex-test docs).
  3. Add one smoke test calling a pure helper and one `convexTest()` query test.
- DONE: `pnpm --filter @app/backend test` exits 0 and reports 2 passing tests; root `pnpm -r --if-present test` now runs them.
- EVIDENCE: `package.json`, `vitest.config.ts`, `convex/lib/smoke.test.ts`.
- Numbers: Vitest default per-test timeout 5,000 ms (vitest.dev/config testTimeout) — kept, not raised.
- Size: ~1.5 h

### OA-0015 — Archive Polar web mocks (PremiumGate, PaywallModal, /checkout)
- Why: PRD §6 — the Polar template mocks are to be removed by ticket. OmniAgent bills through Polar later via a real seam, not these mocks.
- SCOPE: `apps/web/components/payments/`, `apps/web/app/checkout/`, `apps/web/app/success/`, `apps/web/app/page2/`, `apps/web/app/page3/`, `apps/web/components/Navbar.tsx`
- MUTATES: move `PremiumGate.tsx`, `PaywallModal.tsx`, the checkout route and success page to `archive/template-mocks/web/`; drop their imports from page2, page3 and Navbar; remove `@polar-sh/nextjs` from `apps/web/package.json` only if nothing else imports it.
- Steps:
  1. `rg -i 'polar|PremiumGate|PaywallModal' apps/web` and list every site.
  2. `git mv` the files into `archive/template-mocks/web/`; make sure `archive/` is outside every tsconfig `include`.
  3. Replace gated sections in page2/page3 with the ungated content.
  4. Extend the Playwright smoke (`e2e/preview`) to assert `/page2` renders with no paywall dialog.
- DONE: `pnpm -r typecheck && pnpm -r lint && pnpm --filter e2e-preview test` all exit 0; `rg -i polar apps/web --glob '!*.md'` returns nothing.
- EVIDENCE: `apps/web/app/page2/page.tsx`, `apps/web/components/Navbar.tsx`, `archive/template-mocks/web/PremiumGate.tsx`, smoke test diff in `e2e/preview`.
- Numbers: none beyond the zero-match grep; this is removal work (PRD §6).
- Size: ~2 h

### OA-0016 — Archive RevenueCat mobile mocks
- Why: PRD §6 — "No RevenueCat" for OmniAgent; RevenueCat is Tempo-only.
- SCOPE: `apps/mobile/`
- MUTATES: move `revenueCatConfig.ts`, `RevenueCatContext.tsx` and the `(auth)/paywall` screen to `archive/template-mocks/mobile/`; remove the provider from `app/_layout.tsx` and the paywall link from settings; remove `react-native-purchases` from `apps/mobile/package.json`.
- Steps:
  1. `rg -i 'revenuecat|purchases|paywall' apps/mobile` and list every site.
  2. `git mv` the files to the archive; unwrap the provider in `_layout.tsx`.
  3. Add a guard test in `packages/backend` (runner from OA-0005a) that fails if `apps/mobile/package.json` lists `react-native-purchases`.
- DONE: `pnpm -r typecheck && pnpm -r lint && pnpm --filter @app/backend test` exit 0; `rg -i revenuecat apps/mobile --glob '!*.md'` returns nothing.
- EVIDENCE: `apps/mobile/app/_layout.tsx`, `apps/mobile/package.json`, `packages/backend/convex/lib/noRevenueCat.test.ts`.
- Depends-on: OA-0005a (for the guard test).
- Numbers: none beyond the zero-match grep (PRD §6).
- Size: ~2 h

---

## Loop 2 (5 tickets) — opens after Loop 1 merges

1. **#106** (existing issue; covers OA-0010/0011/0012/0014). Re-check scope against code before starting.
2. **#107** (existing issue; covers OA-0013).

### OA-0049 — Beta gate: betaGate.ts pure logic
- Why: BACKEND-SCHEMA §4 / #92 — cap acts at sign-up; founder and allowlist always allowed.
- SCOPE: `packages/backend/convex/lib/`
- MUTATES: `packages/backend/convex/lib/betaGate.ts`, `packages/backend/convex/lib/betaGate.test.ts` (pure logic only; wiring into auth is protected and held for Amit).
- Steps: export `parseCap`, `parseList`, `canCreate(email, existingCount, env)`; unset/invalid cap → 30; emails compared lower-cased and trimmed.
- DONE: `pnpm --filter @app/backend test -- betaGate` exits 0 with ≥5 cases (founder at 100, allowlist at 100, normal at 29 pass, normal at 30 fail, invalid cap → 30).
- EVIDENCE: `betaGate.ts`, `betaGate.test.ts`, `vitest.config.ts` unchanged.
- Depends-on: OA-0005a.
- Numbers: `BETA_MAX_TESTERS=30` (BACKEND-SCHEMA §4, issue #92).
- Size: ~1.5 h

### OA-0061 — Safety: checkInput (coarse codes, before any model call)
- Why: Hard lines §2.1/§2.5; TRD §4 step 5.
- SCOPE: `packages/backend/convex/lib/`
- MUTATES: `packages/backend/convex/lib/safety.ts`, `packages/backend/convex/lib/safety.test.ts`.
- Steps: export `checkInput(text) → {ok:true} | {ok:false, code:'csam'|'self_harm'}`; deterministic matcher over a normalised (NFKC, lower-case) string; never returns or logs the matched text. Test fixtures use neutral placeholder tokens injected via a test-only list, not real harmful phrases.
- DONE: `pnpm --filter @app/backend test -- safety` exits 0; a test asserts the result object has no field containing input text.
- EVIDENCE: `safety.ts`, `safety.test.ts`, `TRD.md` §4 reference in the PR body.
- Depends-on: OA-0005a.
- Numbers: Unicode NFKC normalisation (Unicode UAX #15) before matching.
- Size: ~2 h

### OA-0062 — Safety: checkOutput (same matcher, after generation)
- Why: Hard lines §2.7; TRD §4 step 9.
- SCOPE: `packages/backend/convex/lib/safety.ts`
- MUTATES: add `checkOutput(text)` sharing the `checkInput` matcher; tests in `safety.test.ts`.
- DONE: `pnpm --filter @app/backend test -- safety` exits 0 with an output-side block case and a clean case.
- EVIDENCE: `safety.ts`, `safety.test.ts`, one call-site note in `TRD.md` (no wiring yet).
- Depends-on: OA-0061.
- Numbers: same NFKC rule (UAX #15).
- Size: ~1 h
