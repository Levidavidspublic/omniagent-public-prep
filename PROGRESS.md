# Firebase backend run 2

Date: 2026-11-08. PREVIEW project `omniagent-preview-20261106` only. Convex is not edited.

## Todo

- [x] Phase 0 — housekeeping (WALK)
- [x] Phase 1 — data model doc, PR #172 merged
- [x] Phase 2 — auth PR #173 merged
- [x] Phase 3 — chat PR #174 merged, infra PR #175 restacked
- [x] Phase 4 — preview test 4 passed on #175. Local browser hit the Vercel login wall.
- [x] Phase 5 — REPORT.md

## Checkpoint

- Phase: infra branch `cursor/firebase-infra-cfb5`
- Middleware does not import `NextRequest` from `next/server`. Two Next installs made that annotation fail typecheck.
- Last fact: 2026-11-09 rules tests 6/6 on emulator project `demo-omniagent-preview`. The tighter rules were not released to `omniagent-preview-20261106`. This machine has no Firebase login, and the dev vault has no GCP credential. Production was not touched.
- Next: #174 is merged. #175 is restacked on integration. Merge it when its checks are green.

## AT

- Amit marks `DEEPINFRA_API_KEY`, `ABLITERATION_API_KEY`, and `NANOGPT_API_KEY` as Sensitive on the Vercel preview environment. Values were not read.
- Amit approved a rules release to `omniagent-preview-20261106` only. It did not run. A Firebase login, or `roles/firebaserules.admin` on the preview service account, is still required. The live rules remain the owner-wide rule from 2026-11-08.
- #168 and #169 stay open drafts. Commit author email is `Levidavidspublic@proton.me`. Not rebased here.

## Scope tickets

#176 OA-FB-AUTH, #177 OA-FB-CHAT, #178 OA-FB-INFRA are filed. The code PRs link them with `Closes`.
