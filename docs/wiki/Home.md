# OmniAgent wiki

In-repo wiki (this repo has no GitHub wiki tab requirement beyond these pages). One paragraph + links, per Week-0 W4.

**OmniAgent** is one repo and three products: **Spice** (adult companion + user-authored dramas), **Work** (uncensored research chat), and a **provider / Infra placeholder** that is not a PRD. Session B (16 Sep 2026) is the identity lock. Agents read `AGENTS.md` and `HARD_RULES.md` first, then the ticket in [Tickets.md](./Tickets.md).

| Page | What |
|------|------|
| [Tickets.md](./Tickets.md) | Spice PRD §10 · Work PRD §10 · `needs-amit` UNKNOWNs · one MT-STOP |
| [VISION](../VISION.md) | Positioning |
| [ROADMAP](../ROADMAP.md) | Stages / phases / generations |
| [PROVIDERS](../PROVIDERS.md) | Lanes and env names |
| [BILLING](../BILLING.md) | Tiers and the 30 % floor |
| [Compute-stages.md](./Compute-stages.md) | When to rent and buy GPUs, rough numbers (4 Dec 2026) |
| [CONFORMANCE](../CONFORMANCE.md) | Seam and multi-app amendment |
| [UNKNOWNS](../UNKNOWNS.md) | Open questions |
| [LEDGER](../LEDGER.md) | Factory run log |
| [TEMPLATE_STATE](../TEMPLATE_STATE.md) | Current vs intended `apps/*` |

Week-0 does not apply `agent:ready`. PRs merge into `integration` only under rule 1.4 (all required checks green, no conflicts, inside the ticket MUTATES / SCOPE list; the orchestrator or tester worker clicks merge). Only Amit merges `integration` → `master`. MIT. No secrets.
