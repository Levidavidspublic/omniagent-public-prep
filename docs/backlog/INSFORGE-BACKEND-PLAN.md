# OmniAgent: InsForge backend plan

## Verdict

**InsForge replaces Firebase Auth and Firestore. Keep the current backend paths in place until a separate cutover.** The first slice is one owner-only profile read with a synthetic identity, proven offline. [Q1 (#267)](https://github.com/Levidavidspublic/omniagent/issues/267) records the decision and leads into Q2 and the offline queue. No hosted test, backend flip, or release is authorized here.

**Decision — Amit, 2026-11-26:**

> InsForge replaces both Firebase Auth and Firestore. Start from plan PR #268 and continue Q2 onwards. Fix #268's red e2e-preview check by fixing the commit author.

Use native InsForge Auth and Postgres together. One issuer supplies the identity used by both the session verifier and RLS, with no Firebase token bridge or second runtime credential. The decision does not authorize moving users or changing public sign-in.

**Convex stays frozen**: no code, generated types, schema, auth, environment, deployments, or data changes. Keep `NEXT_PUBLIC_DATA_BACKEND` as it is: only `firebase` selects Firebase; an unset or unrecognized value falls back to `convex`. Do not add a switch value. Rollback for the isolated op is to withdraw its separate server configuration and revert the route if needed. Do not copy data back, fall back within a request, or reverse an applied database migration.

## What exists today

| Surface | On `integration` at `47d874c` |
|---|---|
| Switch and shell | [`shellBackend()`](../../apps/web/lib/shell/account.ts) calls `parseDataBackend()`. [Middleware](../../apps/web/middleware.ts) protects the Convex shell and separately denies non-allowlisted routes on the coming-soon surface. |
| Firebase identity | The Firebase flow uses an email link; the [Firebase whoami route](../../apps/web/app/api/firebase/whoami/route.ts) verifies a Firebase ID token with revocation checking and uses its verified UID. |
| Firebase profile | [`lib/firebase/profile.ts`](../../apps/web/lib/firebase/profile.ts) provisions and subscribes to `users/{uid}`. Whoami reads the same path via the Firebase admin client and reports whether a row exists. Neither path is reused by this slice. |
| Authority | The [Firebase migration plan](FIREBASE-MIGRATION-PLAN.md), [hard rules](../../HARD_RULES.md), and [factory slots](../../factory/SLOTS.md) still govern. The [backend schema](../BACKEND-SCHEMA.md), [TRD](../TRD.md), and [PRD](../PRD.md) explain the owner/private split and product gates. |
| Hosting | [#265](https://github.com/Levidavidspublic/omniagent/pull/265/files) is a frontend hosting inventory. Its preview attempt returned HTTP 500 before a build started. It does not establish an InsForge backend contract and is not a dependency of the offline slice. Leave it alone. |

## First slice: read your own profile

The contract below is the working proposal for the offline slice under the decided target. Read one row. No signup, profile creation or update, frontend wiring, entitlement check, product access decision, or identity import. Use synthetic fixtures only. A real user with no row would get a not-found response, not a row created on GET.

### Identity and tenant key

- **Issuer:** native InsForge Auth in one explicitly approved non-production project. The Next server pins that project's HTTPS origin in server configuration; it never discovers a verifier from the token or request. Ask that project's `GET /api/auth/sessions/current` to verify the bearer via `auth.getCurrentUser()` in SDK server mode. [The official API](https://docs.insforge.dev/api-reference/client/get-current-session) documents the endpoint. [Tagged server source](https://github.com/InsForge/InsForge/blob/v2.3.5/backend/src/infra/security/token.manager.ts) verifies the signature and expiry but does not set or check a fixed `iss` or `aud` for native access tokens. Do not invent a claim value. The hosted project's issuer claims and cross-project rejection remain **UNKNOWN**.
- **Verified subject:** the current-session response's `user.id`, derived by InsForge from the verified JWT `sub` ([middleware](https://github.com/InsForge/InsForge/blob/v2.3.5/backend/src/api/middlewares/auth.ts), [route](https://github.com/InsForge/InsForge/blob/v2.3.5/backend/src/api/routes/auth/index.routes.ts)). Require an authenticated user and a valid UUID. Reject non-access credentials. As a route-side guard, reject a missing explicit `authenticated` role, missing expiry, or a refresh/admin/anon token shape; the tagged verifier can default a missing role, so its success alone is not a token-type check. A local token parse can only reject; it never supplies the owner or proves identity. The same bearer goes to the data API, whose RLS uses [`auth.uid()` from the JWT subject](https://github.com/InsForge/InsForge/blob/v2.3.5/backend/src/infra/database/migrations/044_prefer-request-jwt-claims.sql).
- **Tenant key:** `owner_id` is the project-local auth UUID. One project namespace and one row per owner. No separate workspace, organization, or product tenant in this slice. Never match accounts by email or accept a caller's owner, project, or tenant ID. A later shared workspace needs a new contract.
- **Invite and sign-in boundary:** no public signup, invite redemption, beta gate, email delivery, or InsForge sign-in UI. Keep the existing Firebase magic-link path unchanged; the invite decision stays separate ([#92](https://github.com/Levidavidspublic/omniagent/issues/92)). The [vendor overview](https://docs.insforge.dev/core-concepts/authentication/overview) mentions passwordless links and codes, but the [pinned SDK auth source](https://github.com/InsForge/InsForge-sdk-js/blob/v1.5.2/src/modules/auth/auth.ts) exposes OTP sign-in and link handling for other auth flows; an approved, verified passwordless link-only flow is **UNKNOWN**. Do not substitute a code or password for the hard rule. Do not infer access from this profile or from email verification.

### Table, keys, and grants

One app table: `public.insforge_profiles`. No writes from runtime or signed-in clients.

| Column | Type | Constraints and default |
|---|---|---|
| `owner_id` | `uuid` | `NOT NULL`, primary key, foreign key to `auth.users(id)` with `ON DELETE RESTRICT`. No generated ID or default. |
| `display_name` | `text` | `NOT NULL`, no default. Require `display_name = btrim(display_name)` and `char_length(display_name) BETWEEN 1 AND 80`. |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()`. |
| `deleted_at` | `timestamptz` | Nullable, default `NULL`. Non-null rows are hidden. This reserves a soft-delete marker, not a deletion workflow or a retention promise. |

The primary-key index on `owner_id` also covers the foreign key and the only lookup. No second index. No email, role, paid status, activity flag, or product field. Do not mirror the vendor's editable auth profile or accept its metadata as app authorization.

Enable RLS in the creation migration. Revoke table privileges from `PUBLIC`, `anon`, and `authenticated` before granting the narrow read. Keep the schema usage needed by `authenticated`; no schema changes for other tables. The only policy is `FOR SELECT TO authenticated USING (owner_id = auth.uid() AND deleted_at IS NULL)`. No write policy or write grant. Test the effective grants as well as the policy so inherited/default grants do not silently widen access.

| Caller | SQL grants on this table | Effective access |
|---|---|---|
| `PUBLIC` / `anon` | None | No read or writes. |
| `authenticated` / owner | Column `SELECT` on `owner_id`, `display_name` | Own visible row only. No `INSERT`, `UPDATE`, `DELETE`, or owner reassignment. |
| `authenticated` / other user | Same column `SELECT` | Zero rows for another owner. No writes. A soft-deleted own row is also invisible. |
| Migration or local fixture owner | Separate DDL or fixture privileges | Creates the table or seeds local rows. Never a runtime caller or the subject of an RLS assertion. |
| Project admin / service credential | No new app grant; vendor control plane can bypass RLS | No credential in this operation or offline proof. No app admin endpoint or fallback. |

InsForge exposes tables through its [data API](https://docs.insforge.dev/core-concepts/database/overview). The database policy is the owner boundary even if a caller uses the data API without Next. The [vendor FAQ](https://docs.insforge.dev/faq) documents the admin bypass; a successful privileged read is not proof of RLS. The restrictive FK prevents silent cascades; settle deletion order and retention before any real-user population, including what happens when an auth account is erased.

### One server operation

| Item | Contract |
|---|---|
| Runtime and path | Next.js App Router, `runtime = "nodejs"`, `dynamic = "force-dynamic"`. `GET /api/insforge/whoami` in `apps/web/app/api/insforge/whoami/route.ts`, logic in `apps/web/lib/insforge/whoami.ts`. Server only. No middleware edits. The coming-soon surface stays closed and the default Convex middleware can intercept this path. This contract describes the handler once reached. |
| Request | One `Authorization: Bearer` native access token. No body, query, cookie identity, or caller-selected row. Reject missing or malformed authorization before any backend call; reject query parameters with `400 invalid_request`. |
| Config and credential | Proposed server-only `INSFORGE_BACKEND_URL`, unset by default. When unset, return `404 not_found` without a backend call. If present but not an approved fixed HTTPS origin, fail closed. Create one request-scoped `createClient({ baseUrl, accessToken, isServerMode: true, fetch })`. The custom fetch must set `redirect: "error"` for both session and data calls, overriding any request options. Pin `@insforge/sdk` **`1.5.2`** in the web workspace and root pnpm lock via Q4. [Release](https://github.com/InsForge/InsForge-sdk-js/releases/tag/v1.5.2) · [HTTP client source](https://github.com/InsForge/InsForge-sdk-js/blob/v1.5.2/src/lib/http-client.ts) · [server-mode auth source](https://github.com/InsForge/InsForge-sdk-js/blob/v1.5.2/src/modules/auth/auth.ts). No anon/admin key, token signer, refresh token, user-token cache, or credential fallback. Do not set or ship environment configuration in Q6. |
| Data call | Only after successful session verification: `from('insforge_profiles').select('display_name').eq('owner_id', verifiedId).maybeSingle()`, using the same bearer and RLS. The explicit filter narrows the lookup; it does not replace RLS. Do not query using a decoded or supplied owner ID. |
| Success | `200` with `{ "profile": { "displayName": "…" } }`. No email, UUID, token, or privilege fields. |
| Errors | `400 invalid_request` for unsupported input; `401 unauthorized` for missing, expired, wrong-project, or otherwise invalid identity; `404 not_found` when inactive or when an authenticated caller has no visible row; `503 unavailable` for bad server config, timeouts, upstream errors, or an unexpected response/grant failure. Error body: `{ "error": "<code>" }`. Normalize errors, never echo vendor messages or reveal whether another owner's row exists. |
| Cache and logging | All handler responses: `Cache-Control: no-store`; no shared or Next fetch cache for session or data calls. Do not log request authorization, profile values, email, user IDs, or vendor error payloads. |

### Migration and offline proof

- Q5 adds one root file: `migrations/<YYYYMMDDHHmmss>_insforge_profiles.sql`. Use a 14-digit UTC timestamp, one underscore separator, and the `insforge_profiles` suffix. Freeze the exact timestamped path in the Q5 issue before edits. The [official migration format](https://docs.insforge.dev/core-concepts/database/migrations) runs each file in a transaction. No `BEGIN`, `COMMIT`, or `ROLLBACK` in the migration. Nothing in Q1–Q6 links a hosted project or applies SQL there.
- **Proposed Q3 smoke check:** `bash tests/insforge/run-rls.sh tests/insforge/harness.rls.sql`. Use an already available disposable local Postgres on a private socket. Reject external targets. Load `tests/insforge/auth-fixture.sql` to mirror the tagged `auth.uid()` and `request.jwt.claims` semantics with synthetic subjects. Simulate `anon` and two `authenticated` subjects with ordinary non-owner roles, no bypass and no real JWT. Prove a wrong assertion exits nonzero. Runner availability is **UNKNOWN** until Q3 proves it.
- **Proposed Q5 check:** `bash tests/insforge/run-rls.sh tests/insforge/profiles.rls.sql`. Assert both users can read their own visible row and neither can read the other's. Assert anon, soft-deleted reads, extra-column reads, writes and owner reassignment are denied as specified. Confirm the grants, PK/FK, and name constraints. A local fixture proves SQL behavior, not hosted role mapping, PostgREST column grants, or token validation.
- **Proposed Q6 check:** `node --test apps/web/lib/insforge/whoami.test.ts` and `pnpm typecheck` on the ready runner. Inject the verification and data boundaries. Assert no data call for missing/bad credentials or config, correct use of the verified UUID, no user credential fallback, the response/error map, and no caching. Test that neither session nor data requests follow a redirect, and that a session redirect prevents the data call. This proves route logic, not the hosted verifier. Q4 uses `pnpm@10.26.2`, a frozen install and a no-client import smoke check.

## Phased tickets

Amit authorized continuing from Q2. Follow the dependencies and existing guards; this does not unpause the factory or approve the conditional chat contracts. Keep one issue per scoped ticket. Keep guarded config PRs separate and get Amit's current-head approval where required.

| Phase | Ticket | Dependency and finish line |
|---|---|---|
| Decide and authorize | Q1 · OA-INS-02 | Record Amit's decision to replace both Firebase Auth and Firestore. No code, env, or config changes. |
| Decide and authorize | Q2 · authority rail | After accepted Q1. Align `HARD_RULES.md`, `AGENTS.md`, and `factory/SLOTS.md` to the approved scope. Keep every check and the Convex freeze. Do not unpause the factory. |
| Make offline proof possible | Q3 · local RLS harness | After Q2. Verify a ready offline runner and prove known allow, deny, and deliberate-failure cases. |
| Make offline proof possible | Q4 · SDK rail | After Q2, independent of Q3. Pin the approved SDK and prove the frozen install and import. No runtime entry point. |
| Prove the first slice | Q5 · profile migration | After Q3. Create and test the single read-only table and owner policy locally. No provisioning or import. |
| Prove the first slice | Q6 · verified profile route | After Q4 and Q5, via Amit's hot-file rail. Add and test the default-inactive handler. This is the first slice's finish line, not hosted proof. |
| Conditional chat follow-up | Q7 · conversations | After Q3/Q5 and Q6 in priority order, with chat scope approved. Own rows, bounded ordering index, no change of owner. |
| Conditional chat follow-up | Q8 · messages | After Q7 and agreed retention, status, and writer rules. Require the owned parent; no reassignment or client-forged assistant rows. |
| Conditional chat follow-up | Q9 · transcript read | After Q6 and Q8, via Amit's hot-file rail. One caller-scoped, bounded page with stable ordering and no foreign-row disclosure. No send, streaming, or provider call. |

No live data copy, dual writes, auth linking, profile provisioning, public signup, delete flow, retention job, billing, provider call, or hosting in this queue. The InsForge AI gateway is out. Spice backend work stays blocked by `HARD_RULES.md` §4 until S0. Before a separately authorized hosted proof, settle the project boundary and prove same-project reads, cross-project and wrong-token rejection, and the direct data API's role matrix with synthetic accounts. Before any cutover, settle link-only sign-in and invites, data mapping, retention/deletion, and rollback with Amit.

## Risks

- **Identity confusion:** Firebase UID, Convex ID, and InsForge UUID are not interchangeable. Do not link by email. A fixed project verifier and negative credential tests are release gates, not evidence that hosted behavior already matches the plan.
- **RLS bypass or drift:** An admin read can hide a broken policy. Default privileges and hosted API behavior can differ from a fixture. Test both caller roles, direct API access, and effective grants before real data.
- **Sign-in and middleware:** The owner-only route must not open coming-soon, weaken auth to make a smoke test pass, or silently change the magic-link policy. If the route cannot be reached in the approved preview setup without middleware changes, stop and scope that change separately.
- **Data lifecycle:** Soft deletion hides a row; it does not fulfill an erasure request. The foreign key intentionally blocks an auth-user delete until the profile is handled. No production profiles until retention and deletion are approved.
- **Vendor and hosting:** #265's failure and Firebase's existing Vercel identity dependency are separate risks. Neither is evidence for or against offline InsForge RLS. Vendor terms for OmniAgent content/data are **UNKNOWN**; no product traffic until cleared.

## UNKNOWN

- Whether Amit wants changes to the proposed tenant, schema, operation, SDK or offline gates. The replacement decision settles the backend direction, not each implementation detail.
- Approved non-production project, hosted backend version, actual access-token claim shape and project isolation, revocation behavior, and parity of SDK, PostgREST column grants and RLS. Q3's usable isolated runner is not yet proven.
- Native passwordless link-only behavior at the pinned release, invite/beta and 18+ gate design, migration of existing identities and sessions, profile provisioning, and entitlement authority.
- Retention and deletion order, conversation and message policy, provider/runtime and product gates, and vendor terms for OmniAgent traffic. Production state, Vercel identity portability and #265's preview outcome remain separate.

## Needs Amit, in order

1. Confirm or revise the proposed first-slice details before treating them as a release contract: UUID tenant, owner-only profile/RLS, Next route and SDK pin, offline checks, and default-off rollback.
2. Before hosted proof, authorize it separately and confirm the non-production project. No credentials now.
3. Before real accounts or data, decide the magic-link-only sign-in and invite flow, identity mapping/provisioning, vendor terms, and retention/deletion. Decide the chat and product gates before Q7–Q9. Authorize cutover separately.
