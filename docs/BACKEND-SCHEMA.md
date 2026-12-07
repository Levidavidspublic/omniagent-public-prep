# OmniAgent: 05 Backend schema

> **Version:** six-document set, 3 Oct 2026. Built from factory-v2 `05-BACKEND-SCHEMA.md` (20 Sep), Amit's decisions of 1 to 3 Oct, and `packages/backend/convex/` at `integration` @ 68b5c63.
> **Marks:** **UNKNOWN** = the sources do not say. **(EXTRAPOLATED)** = a fill by the doc writer, not a decision by Amit. Each table is tagged **actual** (in `schema.ts` today), **planned** (in an open ticket) or **target** (v2 design, no ticket yet).
> Set: [00 Index](00-INDEX.md) · [01 PRD](01-PRD.md) · [02 TRD](02-TRD.md) · [03 App flow](03-APP-FLOW.md) · [04 UI brief](04-UI-BRIEF.md) · **05 Backend schema** · [06 Roadmap](06-ROADMAP.md)

## 1. Where the data lives

Convex is the only data store. Test deployment: `first-duck-63` (preview). The prod deployment is live and Amit's only; agents never read or write it.

Files in `packages/backend/convex/` today: `schema.ts`, `auth.ts`, `auth.config.ts`, `http.ts`, `users.ts` (+ `_generated/`).

## 2. Rules for every function

- Every public query and mutation calls `getAuthUserId(ctx)` and only reads or writes the caller's rows. Admin-only or cross-user work goes in `internal*` functions.
- Note: `ctx.auth.getUserIdentity().subject` is `"<authAccountId>|<userId>"`, not a `users._id`. Comparing it to `_id` is the bug in today's `deleteMyAccount` (#107).
- A block stores a status and a coarse code, never the matched text.
- Shells import only `convex/_generated/api`.
- v2 asked for `userId`, `createdAt`, `updatedAt`, `deletedAt` on every table with soft delete, and a `withUser()` wrapper enforced by lint (EXTRAPOLATED in v2). The planned tickets use plain `getAuthUserId` and hard rows without `deletedAt`. Which rule wins is **UNKNOWN**.

## 3. Actual tables (`schema.ts` today)

### `authTables` (from `@convex-dev/auth`)

`users` (overridden below), `authSessions`, `authAccounts`, `authRefreshTokens`, `authVerificationCodes`, `authVerifiers`, `authRateLimits`. Magic-link tokens use `authVerificationCodes` (EXTRAPOLATED from how Convex Auth's email providers work).

### `users` (actual)

| Field | Type | Note |
|---|---|---|
| `email` | `string` | |
| `emailVerified` | `boolean?` | |
| `fullName` | `string?` | the auth callback writes `"User"` when no name is given |
| `role` | `"admin" \| "user"` | new users get `"user"` |
| `userType` | `"free" \| "paid"?` | template paywall field; payments are after V1 |
| `isActive` | `boolean` | new users get `true` |
| `createdAt`, `updatedAt` | `number` | |

Indexes: `by_email` (`email`), `by_role` (`role`), `by_userType` (`userType`).

### Auth (actual)

- `auth.ts`: `convexAuth({ providers: [Password] })`, session 30 days. The `createOrUpdateUser` callback patches an existing user or inserts a new one. **No beta check.**
- `auth.config.ts`: one provider, domain `CONVEX_SITE_URL`.
- `http.ts`: `auth.addHttpRoutes(http)`. JWKS returns 200 on `first-duck-63` (audit 3 Oct).

### `users.ts` public functions (actual) and their state

| Function | Kind | State (audit 3 Oct) | Fix |
|---|---|---|---|
| `getCurrentUser` | query | works: returns the caller or `null` | — |
| `getById` | query | **broken**: anyone can read any user | #106 |
| `listActive` | query | **broken**: lists every active user's PII | #106 |
| `createOrUpdateUser` | mutation | **broken**: public; duplicates the auth callback | #106 / #108 |
| `updateProfile` | mutation | **broken**: edits any user by id (IDOR) | #106 |
| `remove` | mutation | **broken**: deletes any user by id (IDOR) | #106 |
| `updateUserType` | mutation | **broken**: a user can set themselves to `paid` | #108 (on hold) |
| `deleteMyAccount` | mutation | **broken**: compares `subject` to `_id`, deletes nothing, leaves `authAccounts` and `authSessions` | #107 |

## 4. Planned changes (open tickets)

### Sign-in: magic link (#65)

`auth.ts` providers become a Resend email provider using `AUTH_RESEND_KEY` and `RESEND_FROM_EMAIL`. Password goes. `SITE_URL` sets the link target. No schema change.

### Beta cap (#92)

- `betaGate.ts` (pure, no imports) exports `parseCap`, `parseList`, `canCreate(email, existingCount, env)` and `statusShape`. For a brand-new user, `createOrUpdateUser` calls it before the insert and throws `ConvexError("BETA_FULL")` when it returns false.
- Always allowed: `BETA_FOUNDER_EMAIL` and `BETA_ALLOWLIST_EMAILS` (comma-separated, case-insensitive). Others only while the user count is below `BETA_MAX_TESTERS` (unset or invalid = 30). Existing users are never blocked.
- `beta.ts`: public query `status` returns exactly `{ full: boolean }`, with no count and no emails. It counts with `take(cap + 1)`.
- No schema change.

### Chat (#96, #97)

`conversations` (planned)

| Field | Type |
|---|---|
| `userId` | `id("users")` |
| `title` | `string` (from the first message, 40 chars, trimmed) |
| `createdAt`, `updatedAt` | `number` |

Index: `by_user` on `userId`, `updatedAt`.

`messages` (planned)

| Field | Type |
|---|---|
| `conversationId` | `id("conversations")` |
| `role` | `"user" \| "assistant"` |
| `body` | `string` (1 to 4000 chars for user input) |
| `status` | `"streaming" \| "done" \| "blocked" \| "error"` |
| `createdAt` | `number` |

Index: `by_conversation`.

Functions in `chats.ts`: public `create`, `list` (mine, newest first), `messages` (one conversation, owner only), `send` (writes the user message + an empty assistant message, then schedules `internal.chatAction.respond`); internal `appendChunk`, `finish`. `chatAction.respond` (#97) is an internal action: last 20 messages → gates → provider → chunks.

### Spice (#98)

No schema change and no flag. #96 says a later ticket may add a `spice` field; whether it ever lands is **UNKNOWN**.

### 18+ acknowledgement (#102)

A required checkbox on the email form, checked in the browser before a link is sent. **No server-side record is planned.** Where (or whether) to store the acceptance time and terms version (v2: `users.tosAckAt`, `users.tosVersion`) is **UNKNOWN**.

### Delete account (#107)

`deleteMyAccount` keeps no arguments and deletes the caller's `users` row, `authAccounts` and `authSessions` (by the authTables indexes). Planned chat rows (`conversations`, `messages`) are not in #107's scope; deleting them on account delete is **UNKNOWN**.

## 5. Target tables (v2 design, no ticket yet)

All fields (EXTRAPOLATED) in v2 unless a PRD stated them.

| Table | Purpose | Key fields |
|---|---|---|
| `invites` | allowlist rows Amit can create before sign-up (next week's approval flow may use it instead of env lists) | `email`, `part`, `invitedBy`, `redeemedAt?` |
| `usage` | server-side turn counter | `userId`, `part`, `periodStart`, `turns`, `cap` |
| `events` | audit rows: invite, acknowledgement, block (code only), cap hit, memory forgotten | — |
| `characters` (Spice) | one document per character, catalog or custom | `name`, `gender`, `style`, `body`, `outfit`, `personality`, `relationship`, `tags` (max 3, stated), `voice`, `systemPrompt`, `greeting`, `isCatalog`, `ownerId?` |
| `memories` | local adapter behind `MemoryPort` | `userId`, `part`, `characterId?`, `kind`, `text`, `encoding`, `sourceMessageId?`; search index on `text`. `forget` = hard delete |
| `providerLinks` (Work) | only if the A9 reading holds | `provider`, `status`, `linkedAt`, `tokenRef` (never a raw token) |

v2 also put `part`, `characterId?`, `modelId` on chats and `encoding`, `nonce?`, `keyVersion?`, `blockCode?` on messages. The planned #96 tables leave them out. Whether to add them is **UNKNOWN**.

After V1, named only: `entitlements`, `creditsLedger`, `dramas`, `dramaPlays`, `notices`, `preservationHolds`, `ageChecks`, `rations`, `notebooks`.

## 6. Who sees what

| Data | The user | Other users | Amit / staff | Agents |
|---|---|---|---|---|
| Own conversations and messages | yes | never | no read path is built; whether one should exist is **UNKNOWN** | never |
| `users` row | own row | never (after #106) | yes, via the Convex dashboard | never on prod |
| Beta state | `{ full }` only | `{ full }` only | yes | never prints counts or emails |
| Secrets | never | never | Amit only, by NAME | NAME only |

## 7. Not in Convex

Provider keys in any table · card data · identity documents · the text of blocked content · raw user provider tokens.

## 8. ER diagram (actual + planned)

```mermaid
erDiagram
  users ||--o{ authAccounts : has
  users ||--o{ authSessions : has
  users ||--o{ conversations : owns
  conversations ||--o{ messages : contains

  users {
    string email
    boolean emailVerified
    string fullName
    string role
    string userType
    boolean isActive
    number createdAt
    number updatedAt
  }
  conversations {
    id userId
    string title
    number createdAt
    number updatedAt
  }
  messages {
    id conversationId
    string role
    string body
    string status
    number createdAt
  }
```

`authAccounts` and `authSessions` come from `authTables`. `conversations` and `messages` are planned (#96).

## 9. Open questions

1. Store the 18+ acceptance server-side (`tosAckAt`, `tosVersion`)? **UNKNOWN**
2. Soft delete with `deletedAt`, or hard delete? **UNKNOWN**
3. Delete a user's conversations when they delete the account? **UNKNOWN**
4. Allowlist in env (`BETA_ALLOWLIST_EMAILS`) or an `invites` table for next week's approval flow? **UNKNOWN**
5. Keep `role`, `userType` and `isActive` from the template? **UNKNOWN**

## 10. Sources

- factory-v2 `05-BACKEND-SCHEMA.md` (20 Sep).
- Repo `integration` @ 68b5c63: `packages/backend/convex/{schema,auth,auth.config,http,users}.ts`.
- `STATUS-2026-10-03.md` §3 (audit).
- Issues #65, #92, #96, #97, #98, #102, #106, #107, #108.
