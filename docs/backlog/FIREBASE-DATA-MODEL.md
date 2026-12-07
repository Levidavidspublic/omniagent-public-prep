# Firebase data model (OmniAgent PREVIEW)

Date: 2026-11-08. Project: `omniagent-preview-20261106` (Firestore Native, `europe-west3`). Convex files were not changed. This is the layout the Firebase path uses. Production is not in this run.

Live rules deployed 2026-11-08 allow any read/write under `users/{uid}/**` for that user, and deny everything else. The rules file on `integration` is still that blanket. A later PR tightens it so a profile cannot self-grant `admin` or `paid`, and messages are create-only. Deploying that file to the preview project is still AT.

## Where a row goes

Owner data lives under `users/{uid}/...`. `uid` is the Firebase Auth uid. Firebase Auth stores the account, the session and the email-link code. Those Convex auth tables are not copied into Firestore.

| Convex | Kind today | Firebase |
|---|---|---|
| `users` (custom fields in `schema.ts`) | actual | Document `users/{uid}` |
| `authAccounts` | actual, from `authTables` | Firebase Auth user. Not a Firestore collection |
| `authSessions` | actual | Firebase Auth session. Not a Firestore collection |
| `authRefreshTokens` | actual | Firebase Auth refresh token. Not a Firestore collection |
| `authVerificationCodes` | actual | Email-link code, held by Firebase Auth. Not a Firestore collection |
| `authVerifiers` | actual | Firebase Auth. Not a Firestore collection |
| `authRateLimits` | actual | Firebase Auth quotas (Spark). Not a Firestore collection |
| `conversations` | planned (#96), not in `schema.ts` | `users/{uid}/conversations/{conversationId}` |
| `messages` | planned (#96), not in `schema.ts` | `users/{uid}/conversations/{conversationId}/messages/{messageId}` |
| `invites`, `usage`, `events`, `characters`, `memories`, `providerLinks` | target, no ticket | Not created |

HTTP actions in `convex/http.ts` are Convex Auth routes. On the Firebase path those become Vercel routes under `apps/web/app/api/firebase/`. `CONVEX_SITE_URL` has no Firebase twin (see `FIREBASE-ENV-MAPPING.md`).

## `users/{uid}`

Same fields as the Convex `users` row.

| Field | Type | Who writes it |
|---|---|---|
| `email` | string | Set once, from the Auth token. Not changed later |
| `emailVerified` | boolean | Auth |
| `fullName` | string | The signed-in user (`updateProfile`) |
| `role` | `"user"` | Create only. Client cannot set `"admin"` |
| `userType` | `"free"` | Create only. Client cannot set `"paid"` (#108) |
| `isActive` | boolean | Create only, `true` |
| `createdAt`, `updatedAt` | number (ms) | Client clock at write time |

No top-level user list. `listActive` and `getById` are not ported: on Convex they leak or edit other users (#106). Staff reads, if Amit wants them, belong in a later Admin SDK tool. None is in this run.

## Conversations and messages

Nested under the owner so the existing owner rule covers them. Convex's planned top-level tables used a `userId` field and an index. Firestore does not need that index: the path is the owner.

Conversation: `title` (string, 1–40), `createdAt`, `updatedAt` (numbers).

Message: `role` (`"user"` or `"assistant"`), `body` (string, 1–4000), `status` (`"streaming"`, `"done"`, `"blocked"`, `"error"`), `createdAt` (number). Create only. No update, so a client cannot rewrite history.

The preview chat writes the user message and a stored assistant line that says no model was called. Model lanes stay as in the PRD: NanoGPT stock; custom on DeepInfra, Hugging Face or Hyperbolic; Runware for image and video. This run does not call them (no spend).

## Convex function map

| Convex function | Firebase path |
|---|---|
| `auth.signIn` / `signOut` (Password provider) | Firebase Auth email link on `/firebase`. Password is not added. Flag unset: Convex Password stays |
| `users.getCurrentUser` | `onSnapshot` of `users/{uid}` |
| `users.createOrUpdateUser` | Create the profile on first sign-in. Later sign-in updates `emailVerified` and `updatedAt` only |
| `users.updateProfile` | Update `fullName` on `users/{uid}` |
| `users.deleteMyAccount` | Delete `users/{uid}` (subcollections included) and the Auth user, from a server route. The Convex bug that compared `subject` to `_id` does not apply: the path id is the Auth uid |
| `users.getById`, `listActive`, `remove`, `updateUserType` | Not ported (IDOR / self-paid). See #106 and #108 |
| `chats.create`, `list`, `messages`, `send` | Client SDK under `users/{uid}/conversations`. `send` does not schedule a provider |
| `chatAction.respond` | Not ported. No provider call |

Reactive Convex queries are `onSnapshot` listeners. The server route uses `firebase-admin` with the keyless WIF credential (`@vercel/oidc` + `google-auth-library`), preview project only.

## Flag

`NEXT_PUBLIC_DATA_BACKEND=firebase` is the switch. Unset or `convex` leaves the current app on Convex. `/firebase` is the Firebase surface either way, so a preview can be tested without turning the shared Vercel preview env onto Firebase for every branch.

## Not stored

Provider keys, card data, the text of a blocked prompt, raw provider tokens. Storage is off (a default bucket needs Blaze). No file uploads.

## UNKNOWN

- 18+ acceptance stored on the user (`tosAckAt`, `tosVersion`): the schema doc says no server record is planned.
- Soft delete (`deletedAt`) vs hard delete: hard delete on the Firebase path, matching the planned #107 hard delete. Not a new decision for Convex.
- Mobile `EXPO_PUBLIC_FIREBASE_*` is unset. This model is the web preview only.
