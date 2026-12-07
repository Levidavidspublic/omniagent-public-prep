# docs/graph — Graphify output

Built with **graphifyy 0.9.96**. This snapshot covers the **code graph (local AST)** and the
**docs graph (semantic extraction of the markdown in this repo)**. Both passes ran with **no
LLM provider and no API key**: the AST pass is deterministic, and the docs pass was extracted
by the session agent itself and written to the graph as ordinary semantic nodes/edges.

- Built from commit: see `built_at_commit` in `graph.json` (also stamped in `GRAPH_REPORT.md`).
- Committed outputs: `graph.json` (1495 nodes · 2058 edges · 145 communities) and `GRAPH_REPORT.md`.
- Working directory `graphify-out/` stays gitignored, as before.
- CI (`.github/workflows/graphify.yml`) rebuilds the **code-only** artifact `graphify-code-graph`
  on every push to `integration`; it does not produce the docs pass committed here.
- The older committed snapshot is `docs/graphs/omniagent.json`.

## What is in the graph

| Corpus | Files | How it was extracted |
|---|---:|---|
| Code (TS/JS/JSON/YAML/workflows) | 134 | Graphify AST extractor, deterministic, no key |
| Docs (markdown/mdx) | 37 | Semantic pass run by the session agent, no external model |
| Images (Expo/Vercel asset icons) | 9 | **Skipped** — no vision pass in this run |

`docs/graph/wiki/**` from the earlier AST-only pass is **not regenerated here and is now stale**
relative to `graph.json`. It is left in place rather than deleted.

## Requested doc set

| Requested doc | Status | Path in this repo |
|---|---|---|
| Roadmap | **FOUND** | `docs/ROADMAP.md` |
| Tech stack | **MISSING** (no dedicated file; see `README.md`, `docs/TRD.md` §1, `factory/SLOTS.md` → Stack) | — |
| DESIGN.md | **MISSING** (closest: `docs/UI-BRIEF.md`) | — |
| AGENTS.md | **FOUND** | `AGENTS.md` |
| Architecture | **MISSING** (no `ARCHITECTURE.md`; covered by `docs/TRD.md`, `docs/APP-FLOW.md`, `docs/BACKEND-SCHEMA.md`) | — |
| PRD | **FOUND** | `docs/PRD.md` |
| TRD | **FOUND** | `docs/TRD.md` |
| include.md | **MISSING** | — |

All FOUND docs above were read in full and are represented in the graph, including their
cross-links to code (`packages/backend/convex/*`, `apps/web/middleware.ts`, the CI workflows)
and to each other.

## Graph health (from `graphify diagnose multigraph`)

- 7 dangling-endpoint edges and 1 self-loop, all from the AST pass pointing at files that emit no
  symbols (e.g. `globals.css` imports); 104 exact-duplicate edges collapse in the undirected build.
- Community names remain `Community N`: naming them needs an LLM backend, and this run used none.

## Regenerate

```bash
pip install 'graphifyy==0.9.96'
graphify update .          # code only, no API cost
```

The docs pass is the semantic half: re-read the markdown, re-emit the doc/concept nodes and their
edges, merge with the AST output, then rebuild `graph.json` and `GRAPH_REPORT.md` as above.
