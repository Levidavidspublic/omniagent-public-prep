# OmniAgent

One repo, three products, one shared Convex backend. Licensed under the [GNU Affero General Public License v3.0](LICENSE).

| Product | What it is | Intended shells |
|---------|------------|-----------------|
| **Spice** | Adult AI companion — fandom + custom characters, persistent memory, voice, user-authored dramas | `apps/spice-web` (Next.js 16 PWA) · `apps/spice-mobile` (Expo SDK 57 APK / TestFlight) |
| **Work** | Uncensored research chat — academic, erotica writing, moderation, red-teaming. Hard caps. No images. | `apps/work-web` · `apps/work-mobile` |
| **Provider / Infra** | Base chatbot + concurrency-capped inference (Featherless/ModelsLab shape). **Placeholder, not a PRD.** | Parked until Amit un-parks it |

Session B (16 Sep 2026) is the identity lock. Spice is the companion half; Work is the research half; OmniAgent-the-provider stays a one-page placeholder.

**Never the App Store, never Play.** Distribution is PWA (Vercel) + sideloaded Android APK (EAS `preview`) + TestFlight.

## Standing orders

- **[AGENTS.md](./AGENTS.md)** — template rules plus the OmniAgent product section
- **[HARD_RULES.md](./HARD_RULES.md)** — non-negotiables (this file wins over a prompt)

## Docs

| Doc | Role |
|-----|------|
| [docs/VISION.md](./docs/VISION.md) | Positioning for all three products |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Stages, phases, generations |
| [docs/PROVIDERS.md](./docs/PROVIDERS.md) | Lanes, env **names** only, written-permission gates |
| [docs/BILLING.md](./docs/BILLING.md) | Tiers, 30 % floor, credits, MoR |
| [docs/CONFORMANCE.md](./docs/CONFORMANCE.md) | Template seam, what each app may add |
| [docs/UNKNOWNS.md](./docs/UNKNOWNS.md) | Open questions — become `needs-amit`, never guesses |
| [docs/LEDGER.md](./docs/LEDGER.md) | One line per factory run |
| [docs/TEMPLATE_STATE.md](./docs/TEMPLATE_STATE.md) | Current vs intended tree |
| [docs/wiki/Home.md](./docs/wiki/Home.md) | Wiki home |
| [docs/wiki/Tickets.md](./docs/wiki/Tickets.md) | Spice §10 + Work §10 + needs-amit + MT-STOP |

## Current tree (template scaffold)

This clone still has the universal-template layout. The intended OmniAgent layout is recorded in `docs/TEMPLATE_STATE.md` and is **not** created by Week-0.

```
packages/backend/convex/   shared Convex (schema, auth, users, http)
apps/web/                  template Next.js SaaS (will become spice-web / work-web)
apps/mobile/               template Expo app
apps/landing/              static marketing placeholder
```

Intended: `apps/spice-web`, `apps/spice-mobile`, `apps/work-web`, `apps/work-mobile`, plus a provider placeholder. One Vercel project and one EAS identity **per shell**.

## Hard constraints (short)

- **pnpm only** (`packageManager: pnpm@10.26.2`). No second lockfile.
- **Secrets never commit.** Names only in docs and `.env.example`.
- **No `agent:ready`** on Week-0 tickets. Amit flips that label at Gate 1.
- **PRs merge into `integration` only under rule 1.4** (all required checks green, no conflicts, inside the ticket MUTATES / SCOPE file list; the orchestrator or tester worker clicks merge). Amit merges `integration` → `master`.
- **Dependency licensing: MIT.** Do not add AGPL as a direct dependency.

## Day-to-day (template apps, until the graft)

```bash
pnpm install
pnpm run setup
pnpm dev:backend    # Convex
pnpm dev:web        # http://localhost:3000
pnpm dev:landing    # http://localhost:3002
pnpm dev:mobile     # Expo Go QR
```

See [BUILD-NOTES.md](./BUILD-NOTES.md) before claiming it builds. See [CONNECTIONS.md](./CONNECTIONS.md) for GitHub / Convex / Vercel / Expo wiring.
