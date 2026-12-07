<!--
OmniAgent stage-evidence PR template.
Merge rule (rule 1.4, Amit, 2 Oct 2026): auto-merge is OFF. A PR merges into integration only when all
required checks are green, there are no conflicts, and every changed file is inside the
ticket's MUTATES list. The orchestrator or tester worker clicks merge. Only Amit merges into master.
Never apply agent:ready here.
-->

## Stage evidence

- **Stage:** isolate | build | prove
- **Issue:** #
- **Product:** omniagent-spice | omniagent-work | omniagent-provider
- **Phase / generation:**
- **Ticket GOAL (paste, do not paraphrase):**

## Why

<!-- 2–3 sentences. Why this change exists, not which files moved. -->

## DONE evidence

<!-- Copy DONE from the ticket. Attach the proof (URL, command output, screenshot with no masked fields). -->

- [ ] Ticket DONE is met
- [ ] Proof attached or linked above

## Preflight

```
PREFLIGHT: checks=n/n | files=k | secret-scan=pass|fail
```

CI check names (must exist): Typecheck · Lint · Test · Scans (forbidden-tech, ram-only-audit, design-tokens) · Third-party notices (TF-OSS-00) · E2E (Playwright)

## HARD_RULES

Read `HARD_RULES.md` before ticking. Unchecked boxes need a note.

- [ ] No secrets committed; new env names only in `.env.example`
- [ ] No OpenRouter, no Anthropic keys in third-party tools, no Inkling
- [ ] No store submission config (PWA + sideload + TestFlight only)
- [ ] Native `fetch` only — no vendor AI SDKs, no Stripe SDK direct
- [ ] No Zustand / Redux / Jotai / MobX / Recoil
- [ ] Every changed file is inside the ticket's MUTATES list (older tickets: the SCOPE file list)
- [ ] Shared seam / two-app change carries `backend-change`
- [ ] License is MIT — no AGPL dependency added

## Owner

- [ ] `cursor-cloud`
- [ ] `exec:human`
- [ ] `human-amit`

## Reviewer

Rule 1.4: the orchestrator or tester worker merges into `integration` only when all required checks are green, there are no conflicts and the change stays inside MUTATES. Only Amit merges `integration` → `master`.
