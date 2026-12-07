# Template state

Recorded 16 Sep 2026 during Week-0 scaffold. Update this file when the tree, CI names, or generated context artefacts change.

## Current tree (what is in git today)

Universal monorepo template scaffold. Not yet the OmniAgent app names.

```
packages/backend/convex/     shared Convex (schema, auth, users, http)
apps/web/                    template Next.js SaaS (Polar routes)
apps/mobile/                 template Expo app (RevenueCat)
apps/landing/                static Next.js marketing placeholder
```

- Package manager: `pnpm@10.26.2` (root `packageManager`). One lockfile.
- Default branch: `master`. Agents land on `integration`.
- No Polar Convex stubs. Mobile-only modules flagged in `docs/MOBILE-ONLY-CONVEX.md`.
- License: MIT (`LICENSE`).

## Intended OmniAgent layout (not created by Week-0)

Template §11 names one `apps/web` and one `apps/mobile`. OmniAgent needs three products × two shells. **Amendment:** §11 steps 3–4 run once **per shell**.

```
apps/spice-web/              Next.js 16 PWA — Spice
apps/spice-mobile/           Expo SDK 57 — Spice APK / TestFlight
apps/work-web/               Next.js 16 PWA — Work
apps/work-mobile/            Expo SDK 57 — Work APK / TestFlight
```

Provider / Infra remains a **placeholder** (no `apps/omniagent-web` this fortnight unless Amit un-parks it). Existing rule: no `apps/*` imports another `apps/*`.

One Vercel project and one EAS identity **per shell**, not per repo. Shared: `packages/backend`, `packages/core`, `packages/ui`, `packages/config`.

## CI check names (cloned from tempo-rhythm)

Workflow: `.github/workflows/ci.yml` (`name: CI`). Job `name:` values must stay exactly:

1. `Typecheck`
2. `Lint`
3. `Test`
4. `Scans (forbidden-tech, ram-only-audit, design-tokens)`
5. `Third-party notices (TF-OSS-00)`
6. `E2E (Playwright)`

Week-0 implementations are stubs (`echo`) so the checks exist. Do not rename.

## Convex (weekend S2 — not this PR)

Intended one schema, app-scoped by `workspaceId`: template base tables + Spice (characters, chats, memories, credits, dramas, notices, gate) + Work (chats, usage, rations, `users.acknowledgedAt`). Dev + staging + prod names land here when created.

## Knowledge graph

| Tool | Canonical path | Status | Nodes | Edges | Notes |
|------|----------------|--------|------:|------:|-------|
| Graphify (`graphifyy==0.9.74`) | `docs/graphs/omniagent.json` | generated | 1023 | 1309 | First W0 pass (`graphify update . --no-cluster`). Path-sanitized, compact JSON. Working dir `graphify-out/` is gitignored. CI on every push to `integration` uploads `graphify-out/graph.json` as artifact `graphify-code-graph` (workflow `Graphify`, `graphify extract . --code-only`). Failed empty sources: `apps/mobile/eas.json`, `packages/backend/convex.json`. |
| Understand Anything | `.ua/knowledge-graph.json` | not generated | — | — | No real UA dashboard graph on this machine. Do not invent one. Generate only via the project `/understand` skill when the Cursor plugin is enabled. |

Project skills:

| Skill | Path |
|-------|------|
| Graphify | `.agents/skills/graphify/SKILL.md` |
| Understand Anything | `.agents/skills/understand-anything/SKILL.md` |

Ignored working output:

| Path | Why |
|------|-----|
| `graphify-out/` | Graphify cache, manifest, and raw `graph.json` |

## Regenerate on merge

After any merge that changes source layout, regenerate both graphs in the same
follow-up PR (or the next W0 / S8 pass). Ticket CONTEXT fields should point at
the live paths in the table above.

1. **Graphify** — from repo root, with `graphifyy==0.9.74`. The live rebuild is the CI artifact `graphify-code-graph` (workflow `Graphify` on every push to `integration`). A local regenerate still writes the sanitized snapshot:

   ```bash
   graphify update . --no-cluster
   ```

   Path-sanitize `graphify-out/graph.json` (strip machine-absolute prefixes such
   as `/workspace/`) and write the compact copy to
   `docs/graphs/omniagent.json`. Update the counts in this table.

2. **Understand Anything** — run the project `/understand` skill (see
   `.agents/skills/understand-anything/SKILL.md`) only when the Cursor
   **understand-anything** plugin is enabled. Commit `.ua/knowledge-graph.json`
   only if it is a real generated graph. Then set this table’s UA row to
   **generated** and record node/edge counts.

Graphify structural facts win over semantic guesses when they disagree.
No secrets in graphs or PRs.
