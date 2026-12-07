# OmniAgent: Convex to Firebase migration plan

Dated 2026-11-20. Owner decision: Amit, 20 Nov 2026 ("Tempo Flow and OmniAgent are moving from Convex to Firebase"). Written by the round-1 orchestrator (Lane F2). This file is the single plan. Tickets are cut from the WORK LIST below, in order.

Older files this plan builds on: `docs/backlog/FIREBASE-DATA-MODEL.md` and `docs/backlog/FIREBASE-ENV-MAPPING.md`. Where they say "Convex stays", this plan wins.

## Verdict

OmniAgent is close. Convex holds only sign-in and one `users` table (about 500 lines). A working Firebase path already exists under `/firebase` behind the switch `NEXT_PUBLIC_DATA_BACKEND`. What is left: make the normal app screens use Firebase when the switch is `firebase`, copy the few users, flip the switch, delete the Convex package.

Rule for every ticket: **no orphan code**. A ticket is done only when a screen or a server route uses what it added.

## What exists today (measured 20 Nov, integration 4fc855d)

| Thing | Number |
|---|---|
| Convex tables | `users` + the Convex Auth tables |
| Convex functions | `users.ts`: getCurrentUser, getById, listActive, createOrUpdateUser, updateProfile, remove, updateUserType, deleteMyAccount. `auth.ts` (Password provider), `http.ts` (auth routes only) |
| Files outside the backend that call Convex | 15: 8 web, 7 mobile (listed below) |
| Convex extras | none (no storage, cron, scheduler or vector index) |
| Firebase already in the repo | `firebase` and `firebase-admin` in `apps/web`; `apps/web/lib/firebase/` (client, admin, wif, profile, chat, paths, signInApi); `components/firebase/FirebaseProvider.tsx`; `components/shell/FirebaseShellGate.tsx`, `useFirebaseAccount.ts`; pages `/firebase`, `/firebase/finish`, `/firebase/chat`; routes under `/api/firebase/` (magic-link, deliver-link, whoami, delete-account, health, authorized-domain); `firestore.rules` with per-field rules |

Web files that import Convex (8). Six already read the switch and take the Firebase path when it is `firebase` (checked by grep on 20 Nov, not yet by an E2E run): `app/(shell)/(auth)/layout.tsx`, `app/(shell)/layout.tsx`, `components/Navbar.tsx`, `components/payments/PremiumGate.tsx`, `components/providers/providers.tsx`, `middleware.ts`. Two do not read the switch at all: `components/SignInModal.tsx`, `components/SignUpModal.tsx`.

Mobile files still on Convex: `app/_layout.tsx`, `app/(auth)/_layout.tsx`, `app/(auth)/sign-in.tsx`, `app/(auth)/sign-up.tsx`, `app/(authenticated)/_layout.tsx`, `app/(authenticated)/index.tsx`, `app/(authenticated)/settings.tsx`.

## Firebase side

| | Preview | Production |
|---|---|---|
| Project | `omniagent-preview-20261106` | `omniagent-production` |
| Plan | Spark | Spark |
| Auth | Email link | Email link |
| Firestore | `(default)`, Native, `europe-west3` | same |
| Server access | Keyless: Vercel OIDC to `firebase-preview-admin` | `firebase-production-admin`. On 10 Nov the Firebase and GCP names existed on Vercel Preview only. Current Production state UNKNOWN. |

Products used: **Auth** and **Firestore**. Not used: Storage, Cloud Functions, Hosting (same reasons as Tempo: no files stored, paid plan needed, Vercel hosts).

| Convex | Firebase side |
|---|---|
| `auth.signIn` / `signOut` (Password) | Firebase Auth email link. No password. |
| `users.getCurrentUser` | `onSnapshot` of `users/{uid}` (`lib/firebase/profile.ts`) |
| `users.createOrUpdateUser`, `updateProfile` | profile write, checked by the rules |
| `users.deleteMyAccount` | `/api/firebase/delete-account` |
| `users.updateUserType` | server only. A client can never set `paid`. Payment webhooks decide it. |
| `users.getById`, `listActive`, `remove` | not ported (they exposed other users; see the data model file) |

## Keys (names only)

Runtime needs no secret. 1Password dev vault, checked 20 Nov: `Convex — omniagent — CONVEX_DEPLOY_KEY (preview)` and `(production)` = SET (for the export). No Firebase or GCP item exists.

Still missing (AT):
1. A way for an agent to deploy `firestore.rules` and to run the user import: a dev-vault item `Firebase — omniagent — deploy (preview)` and `(production)`, or Amit deploys himself.
2. Firebase and `GCP_*` names on Vercel Production, if still unset.
3. `EXPO_PUBLIC_FIREBASE_*` for mobile.

## Data copy

Convex holds only user rows. Export both deployments (kept), count the users, then for each user: create the Firebase Auth user by email and write `users/{uid}` with `fullName`, `userType`, `isActive`, `createdAt`. Passwords are not copied: people sign in by email link. The import can run twice without duplicates. If the count is a handful of test accounts, Amit decides whether to import at all.

## Cut-over and rollback

- Preview: set `NEXT_PUBLIC_DATA_BACKEND=firebase` on Vercel Preview once the E2E harness (OF-002) passes with the switch on `firebase`.
- Production: Amit's yes in chat.
- Rollback: set the switch back to `convex` and redeploy. Convex stays untouched until Stage 3.

## Tests

- Unit tests with `node --test` in the same ticket.
- The local E2E harness (ticket OK-01, PR #223) runs with the switch on `convex` and on `firebase`.
- Rule tests (`apps/web/lib/firebase/rules.test.ts`) before any rules deploy.
- Required checks stay: ci, e2e-preview, secret-scan, config-guard, scope-guard.

## Lanes

**K** = kitchen ticket (type `component`, at most 3 files + 1 test, no hot files). **R** = rail: needs a hot or guarded file; one Codex job and one `config` PR, run by the orchestrator.

## WORK LIST (in order)

### Stage 0: rails

| ID | Lane | What exists after it | Needs |
|---|---|---|---|
| OF-001 | R | This plan is on integration. `AGENTS.md` (repo part) and `factory/SLOTS.md` say: the backend is moving to Firebase, tickets come from this plan, `packages/backend/convex/**` is read-only until Stage 3. Draft PR #185 ("name Firebase as the backend") is folded in or closed. | none |
| OF-002 | K | The local E2E harness (existing ticket OK-01, PR #223) is merged. It stays first. | none |
| OF-003 | R | The harness runs twice in CI, switch `convex` and switch `firebase`. | OF-002 |

### Stage 1: screens

| ID | Lane | What exists after it | Needs |
|---|---|---|---|
| OF-101 | K | `components/SignInModal.tsx` and `components/SignUpModal.tsx`: with the switch on `firebase` they show no password form, only a short panel that sends the person to the email-link sign-in (`shellSignInPath`). A pure helper in `lib/shell/account.ts` decides; both modals use it. | none |
| OF-103 | K | E2E walk with the switch on `firebase` (in the harness from OF-002): open the shell signed out, reach the sign-in, see the navbar and the premium gate render with no Convex client mounted. This proves the six files that already read the switch. Anything that fails becomes its own ticket. | OF-002 |
| OF-107 | R | Server identity: land PR #200 (verify the Firebase bearer token on the server) or re-cut it; every `/api/firebase/*` route that changes data uses it. | none |
| OF-108 | R | `firestore.rules`: a profile cannot grant itself `admin` or `paid`; messages are create-only; rule tests pass; deployed to PREVIEW. | deploy access (AT 1) |

### Stage 2: data and flip

| ID | Lane | What exists after it |
|---|---|---|
| OF-201 | R | Convex exports of preview and production saved; user counts written down. |
| OF-202 | K | Import script: export in, Firebase Auth users + `users/{uid}` out; safe to run twice; dry-run mode prints counts only. |
| OF-203 | R | Import into preview done; counts match. |
| OF-204 | R | Preview switch set to `firebase`; harness passes. |
| OF-205 | AT | Production import and flip. Amit's yes needed. |

### Stage 3: remove Convex

| ID | Lane | What exists after it |
|---|---|---|
| OF-301 | R | The Convex half of all 8 web files is deleted; `/firebase` pages move to the normal paths (`/sign-in`, `/chat`). |
| OF-302 | R | `packages/backend` is removed; `convex` and `@convex-dev/auth` leave every `package.json`; Convex variables and `.github/workflows/convex-deploy-test.yml` are removed; `scope-guard.config.json` data folders point at the Firebase server folders. |
| OF-303 | R | `AGENTS.md`, `CLAUDE.md`, `HARD_RULES.md`, `factory/SLOTS.md`, the docs and the kitchen prompts name Firebase and no longer mention Convex. |

### Stage 4: mobile

The 7 mobile files move to the Firebase JS SDK with `EXPO_PUBLIC_FIREBASE_*`. Starts after the web flip on preview.

## Open Firebase pull requests to settle first (they overlap this plan)

#169 docs keyless setup, #185 rules name Firebase, #198 preview magic-link origin, #200 server identity, #208 persona repository, #209 chat stream client, #210 Firebase alpha preview. Each is landed, re-cut as a ticket here, or closed. The orchestrator decides per PR after reading its diff; closing is Amit's.

## UNKNOWN

- How many real users exist in Convex production and preview (OF-201 answers it).
- Which credential an agent may use to deploy rules.
- Whether Firebase and `GCP_*` names exist on Vercel Production today.
- Whether mobile shares the web app's Firebase app id.
