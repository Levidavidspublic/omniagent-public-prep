# Conversion notes: read before building any OmniAgent Noir screen

Everything under `docs/design/omniagent-noir/` is a **reference copy** of the designer export (9 Nov 2026) and the Noir pack (8 Nov 2026), kept unedited for traceability. It is not authoritative for product facts: the repo's `HARD_RULES.md`, `docs/DECISIONS.md`, root `README.md` and `SCREEN-ROUTE-MAP.md` section 4 (newest wins) override it. Review notes from CodeRabbit on PRs #332 and #334 are recorded here as build instructions.

## Overrides
1. **Sign-in is the InsForge 6-digit email code**, not magic link: Amit's decision in issue #330 (4 Dec 2026), recorded in `docs/DECISIONS.md` and `HARD_RULES.md` by PR #322 (dated entry "2026-12-04 11:19"). Until #322 merges, `integration` still shows the older magic-link rule; #330 is the newer decision and wins.
2. **Motion:** no loop under 11 s; play once and settle; `prefers-reduced-motion` stops everything.
3. **Prices and costs** in `pack/product-docs/BILLING.md` are draft maths, not decisions (CodeRabbit found the Starter floor should be about $1.644, not $1.31, and the Max headroom is unstated). Prices come only from the live Whop plans and `apps/web/lib/payments/plans.ts`.
4. **License:** the repo root `README.md` wins over the brief's "GPL-3.0" line.

## Behaviour the screens must get right (the HTML mock-ups are wrong here)
- **O-12 app shell, narrow screens:** opening Menu must show the sidebar (not just the scrim) and keep `aria-expanded` truthful.
- **O-13 chat, empty state:** after "New case", the first sent exchange must be visible (the mock hides it inside the hidden thread).
- **O-14 source dialog (web and mobile):** initialise after the dialog exists (React handles this); keep hidden controls out of the focus loop; Tab cycles only visible controls.
- **O-15 research:** a started or retried run must be able to reach the report state; Stop is not the only path.

## Pack gaps (not blocking)
- `pack/product-docs/00-READ-THIS.md` and `README.md` link to files from the original folder layout that are not in this repo. In this repo the design lives in `DESIGN.md`, `pack/`, `web/`, `mobile/`.
- `pack/RULES.md` item 24 requires opening the pack's example files, which were not committed (large duplicates). Converters use the exported `web/` and `mobile/` screens instead.
