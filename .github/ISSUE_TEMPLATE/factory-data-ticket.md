---
name: Factory data ticket
about: The ONE ticket per batch that owns packages/backend/convex/ (schema, functions, generated types).
title: "[OMNI-Bxx-01] <goal>"
labels: ["ticket:data"]
---
---
ticket: OMNI-Bxx-01
batch: Bxx
type: data
lane: claude             # data tickets are always claude
scope:
  - packages/backend/convex/
depends_on: []
contract:                # every name this ticket must create, exactly as component tickets will call it
  - api.<module>.<name>(args: {...}) -> <ReturnType>
overlap_test: false
expected_merge: clean
hold: false              # ignored for data tickets: they are never held
---

FOR:
WHEN:
WHY:
GOAL:
SCOPE: packages/backend/convex/ only (schema, functions, AND the regenerated packages/backend/convex/_generated/ files)
MUTATES:
STEPS:
1. Change packages/backend/convex/ to provide every name in `contract:`.
2. Regenerate the generated code (`pnpm --filter @app/backend codegen`) and COMMIT `packages/backend/convex/_generated/` in this PR. Apps import `@app/backend/convex/_generated/api`; without the files the component PRs' typecheck fails. Codegen needs Convex auth (login or deploy key); if you have none, say so in REPORT, never hand-edit _generated.
3. `pnpm typecheck && pnpm lint`.
DONE: every `contract:` name exists in packages/backend/convex/_generated/api.d.ts; checks green.
EVIDENCE:
DO NOT: deploy anything (merge to integration deploys to TEST first-duck-63 via convex-deploy-test; live outgoing-fennec-727 is Amit's); touch files outside packages/backend/convex/.
REPORT:
