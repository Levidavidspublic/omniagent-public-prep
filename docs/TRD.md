# OmniAgent: 02 TRD (technical requirements)

> **Version:** six-document set, 3 Oct 2026. Built from factory-v2 `02-TRD.md` (20 Sep + 30 Sep update), Amit's decisions of 1 to 3 Oct, and a read of the repo at `integration` @ 68b5c63.
> **Marks:** **UNKNOWN** = the sources do not say. **(EXTRAPOLATED)** = a fill by the doc writer, not a decision by Amit. "Planned" = specified in an open ticket, not in the code yet.
> **Rule:** if this doc and the code disagree about what exists today, the code wins. Secrets appear by NAME only.
> Set: [00 Index](00-INDEX.md) · [01 PRD](01-PRD.md) · **02 TRD** · [03 App flow](03-APP-FLOW.md) · [04 UI brief](04-UI-BRIEF.md) · [05 Backend schema](05-BACKEND-SCHEMA.md) · [06 Roadmap](06-ROADMAP.md)

## 1. Stack: decided, actual, gap

| Layer | Decided | In the repo today (68b5c63) | Gap / ticket |
|---|---|---|---|
| Package manager | **Bun only** (2 Oct) | root `packageManager: pnpm@10.26.2`, `pnpm-lock.yaml`, scripts call `pnpm --filter`; no `bun.lock` | Bun migration chain, umbrella #109 (#90 → #83 → #84 → #85 → #69 → #86 to #89 → #110 → #111) |
| Monorepo | turbo workspaces | turbo, workspaces `apps/*`, `packages/*` | — |
| Node | 22 LTS | `engines.node ^22.18.0 \|\| >=24.0.0` | — |
| Backend | Convex + Convex Auth | `packages/backend` (`@app/backend`), convex ^1.31.0, `@convex-dev/auth` ^0.0.90 | — |
| Sign-in | **Magic link only** (Resend, `AUTH_RESEND_KEY`) | `convexAuth({ providers: [Password] })`, 30-day session | #65, #66, #67 (web), #68 mobile (needs Amit) |
| Web | Next.js App Router on Vercel | `apps/web`: Next **15.5.7**, React 19.2.3, Tailwind v4, shadcn (button, card, dialog, input, label), Biome | v2 said Next 16. Upgrade is not decided: **UNKNOWN** |
| Landing | — (no marketing at V1, A10) | `apps/landing`: Next 15.5.7 | whether V1 keeps it is **UNKNOWN** |
| Mobile | Expo + expo-router + NativeWind + EAS | `apps/mobile`: Expo **~53.0.11**, expo-router ~6.0.19, React Native 0.81.5, NativeWind 4, RevenueCat | v2 said Expo SDK 57. expo-router 6 / RN 0.81 belong to a newer SDK than 53, so the pins are mismatched (EXTRAPOLATED reading of the versions) |
| Shared logic | v2: `packages/core` (domain, use-cases, ports) and `packages/ui` | **not present.** Only `packages/backend` | planned chat code lives in `packages/backend/convex/lib/` (#82, #95, #98). Whether `packages/core` is still wanted is **UNKNOWN** |
| Payments | after V1 | web: `@polar-sh/nextjs`, `/checkout` (Polar sandbox), `PAYWALL_ENABLED=true`, `MOCK_PAYMENTS=true`. Mobile: RevenueCat | whether V1 takes money is **UNKNOWN** |
| Lint / test | Biome; unit tests; Playwright click-paths | Biome present. No unit-test runner wired. Playwright planned | #61 (Playwright harness), #69 (real CI) |
| Model calls | native `fetch`, one file per provider; no vendor AI SDKs | none yet | planned `lib/provider.ts` (#95) |

## 2. Services and hosts

| Service | Host | Job | State |
|---|---|---|---|
| Convex test deployment `first-duck-63` | Convex cloud | preview backend: auth, users, chats, beta cap | Convex Auth HTTP routes and JWKS work (audit 3 Oct) |
| Convex prod deployment | Convex cloud | live backend | **agents never touch it** |
| Web preview | Vercel | `https://preview.omniagent1.dev` | serves the template app today |
| Web live | Vercel | `master` | Amit only |
| Email | Resend, domain `omniagent1.dev` verified | magic links | domain verified (weekend goals note) |
| Model provider | Together AI or DeepInfra, runtime API | Spice and Work chat | planned (#95). Which one is the default: **UNKNOWN** |
| Streaming host | Convex action that patches a message row; the client reads it with `useQuery` | streams tokens | planned (#97). This settles v2's "Convex or Vercel" question in favour of Convex (EXTRAPOLATED from the ticket design; Amit has not ruled on it) |
| Memory engine | none at V1 | local adapter behind `MemoryPort` | not built; EverOS was the 18 Sep incumbent |
| Railway or any third host | — | — | forbidden (A3) |

## 3. Environments and flow

`ticket/<ID>` branch → PR into **`integration`** → every machine check passes → agent auto-merge → deploy to **preview** (Convex `first-duck-63` + `preview.omniagent1.dev`) for internal testing → **`master`** = live, deployed by Amit only.

- Required checks on `integration`: Typecheck, Lint, Test, Scans, Third-party notices, E2E (Playwright), config-guard. Today the CI jobs are echo stubs (audit 3 Oct); #69 makes them real.
- #91 plans an automatic deploy to `first-duck-63` on every push to `integration`. Not built.
- Workflows present: `ci.yml`, `claude.yml`, `config-guard.yml`, `dispatch-router.yml` (#105, Bun-only).
- Automations stay **paused** until three gates pass: the repo has moved to the `Levidavidspublic` org, the wiki holds this doc set, and the tickets are rewritten with Graphify (next-week note, 3 Oct).
- Broken-ticket rule: a ticket that fails more than three times stops, and its dependents pause (3 Oct).
- Reviewer: Bugbot (Greptile disconnected, 3 Oct). Whether a review counts as a machine check: **UNKNOWN**.
- No configuration work on Friday or Saturday ("Shabbat light", 3 Oct).

### Environment variable NAMES

Names only. "Set" means Amit reported it as set; values are never written down.

| Name | Where | Read by code today? | State |
|---|---|---|---|
| `CONVEX_SITE_URL` | Convex | yes, `auth.config.ts` | built in |
| `NEXT_PUBLIC_CONVEX_URL` | Vercel / web | yes | set (preview) |
| `EXPO_PUBLIC_CONVEX_URL` | EAS / mobile | yes | **UNKNOWN** |
| `SITE_URL` | Convex | Convex Auth reads it for redirects | set on `first-duck-63` to the preview URL |
| `AUTH_RESEND_KEY` | Convex (both deployments) | not yet (planned #65) | set |
| `RESEND_FROM_EMAIL` | Convex | not yet (planned #65) | exists |
| `RESEND_API_KEY` | Convex | no | exists; overlap with `AUTH_RESEND_KEY` is **UNKNOWN** |
| `BETA_MAX_TESTERS` | Convex (both deployments) | not yet (planned #92) | set to 30 |
| `BETA_ALLOWLIST_EMAILS`, `BETA_FOUNDER_EMAIL` | Convex | not yet (planned #92, #93) | **UNKNOWN** |
| `CHAT_PROVIDER` (`together` \| `deepinfra`), `CHAT_MODEL` | Convex | not yet (planned #95) | **UNKNOWN** |
| `TOGETHER_API_KEY`, `DEEPINFRA_API_KEY` | Convex (server-side only) | not yet (planned #95) | set as Cursor secrets; whether set in Convex env is **UNKNOWN** |
| `NEXT_PUBLIC_POLAR_MONTHLY_PRODUCT_ID`, `NEXT_PUBLIC_POLAR_YEARLY_PRODUCT_ID`, `POLAR_ACCESS_TOKEN`, `POLAR_SUCCESS_URL` | Vercel / web | yes | **UNKNOWN** (payments are after V1) |
| `NEXT_PUBLIC_PRIVACY_URL`, `NEXT_PUBLIC_TERMS_URL`, `NEXT_PUBLIC_WEB_APP_URL` | Vercel / web | yes | **UNKNOWN** |
| `EXPO_PUBLIC_REVENUECAT_*`, `EXPO_PUBLIC_PRIVACY_POLICY_URL`, `EXPO_PUBLIC_TERMS_OF_SERVICE_URL` | EAS / mobile | yes | **UNKNOWN** |
| `CONVEX_DEPLOY_KEY` | CI (for #91) | no | **UNKNOWN** |

Provider keys never go in a `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*` variable. No `AI_*` variable exists, and none may be added.

## 4. Chat pipeline (planned, tickets #82, #95, #96, #97, #98)

Gate chain, server-side, before any model call:

1. `getAuthUserId(ctx)`: no user → refuse.
2. Beta cap / allowlist (`betaGate.ts`, #92). In V1 the cap acts at sign-up, not per message.
3. 18+ acknowledgement recorded (#99 to #102). Where it is stored is **UNKNOWN** (see 05 §4).
4. Turn cap: **UNKNOWN** value; not in a ticket yet.
5. `checkInput(text)` (#82): `csam` or `self_harm` → the message row gets `status: "blocked"`; self-harm gets `SELF_HARM_REPLY`.
6. Prompt = `SYSTEM_RULES` → `SPICE_PROMPT` (Spice part, #98; no off flag) → the last 20 messages.
7. `streamChat()` (#95): `fetch` to Together AI or DeepInfra by `CHAT_PROVIDER`, with `CHAT_MODEL`. Errors: `CHAT_NOT_CONFIGURED` (no key), `CHAT_PROVIDER_ERROR`.
8. `appendChunk` every ~200 ms or ~200 characters (internal mutation) → the row streams to the client through `useQuery`.
9. `checkOutput(full text)` → block on a hit; `finish` sets `done`, `blocked` or `error`.

A block returns a coarse code, never the matched text. The model is never called before steps 1 to 5 pass.

Default model: **UNKNOWN**. #95 suggests `meta-llama/Llama-3.3-70B-Instruct-Turbo` on Together (EXTRAPOLATED).

## 5. Memory

v2 design kept: one `MemoryPort` with `remember`, `recall`, `context`, `forget`, `export`, all keyed by `userId`. V1 uses a local adapter (Convex rows, plain text search) (EXTRAPOLATED in v2; Amit has not accepted it). Gen 1 memory is plain server-side; E2EE memory synced across devices is Gen 2+ (26 Sep). Not built and not in a ticket: **UNKNOWN** timing.

## 6. Security rules

- Every public Convex function calls `getAuthUserId` and filters by the caller. Today's `users.ts` breaks this: `listActive` and `getById` leak PII, `updateProfile` and `remove` let one user change another, `updateUserType` lets a user make themselves paid, `createOrUpdateUser` is public, and `deleteMyAccount` is broken. Fixes: #106 (F1), #108 (F2, on hold), #107 (F3).
- Secrets by NAME only. Amit sets every secret. Agents never print one.
- No claim of enclave, TEE or end-to-end encryption in any copy until Amit's research lands. The encryption direction is RAM-only processing, encryption at rest and attestation (26 Sep); design **UNKNOWN**.
- Encryption seam: `messages` may carry an `encoding` tag (`plain` \| `e2ee-v1`) so the ruling changes no table (EXTRAPOLATED in v2; not in #96).
- Turnstile before a magic link is sent: next week (#63).
- Secret scan in CI: #70.

## 7. Forbidden

OpenRouter · Anthropic keys or OAuth in a third-party tool · Railway or any third host · Composio (Executor is used instead) · pnpm or npm for installs · vendor AI SDKs · axios/ky/got · Supabase (Firebase is allowed: a change may move to production once it is proven in preview; Amit, 2026-11-08) · Clerk/Auth0/NextAuth · Stripe SDK direct · state libraries (Zustand, Redux, Jotai, MobX, Recoil) · store submission (TestFlight included) · FlyonUI · Venice · Inkling · Novita · Fireworks · fal · Z.ai · NVIDIA NIM · HF Inference Providers router · OpenAI API for code agents · code models above mid-tier (Opus, Sol, Fable, Astra).
**Allowed since 30 Sep:** Together AI. DeepInfra is in use for runtime chat (2 Oct).

## 8. Code-agent lanes

| Lane | Takes |
|---|---|
| Cursor | front end |
| Claude Code | backend, sign-in, tests |
| Codex | CI, docs, refactors |
| Grok Bot | GitHub issues, labels, GUI-only settings |
| Amit | decisions, secrets, spend, live |

Router: `dispatch-router.yml` (#105). The Claude lane fails in this repo (run 37117378571: the job errors after one turn). The cause looks like the repo's Claude secret; fixing it is waiting on Amit. Next week the router moves to GitHub's own inference / a gh-aw Copilot dispatcher (3 Oct).

## 9. Open questions

1. Upgrade to Next 16 and a matching Expo SDK, or stay on Next 15.5.7 / Expo 53? **UNKNOWN**
2. Is `packages/core` still wanted, or does logic stay in `packages/backend/convex/lib`? **UNKNOWN**
3. Default `CHAT_PROVIDER` and `CHAT_MODEL`? **UNKNOWN**
4. Are `TOGETHER_API_KEY` / `DEEPINFRA_API_KEY` set in Convex env on `first-duck-63`? **UNKNOWN**
5. Remove Polar and RevenueCat from V1, or keep them mocked? **UNKNOWN**

## 10. Sources

- factory-v2 `02-TRD.md` (20 Sep, update 30 Sep).
- Repo `integration` @ 68b5c63: `package.json`, `apps/*/package.json`, `apps/web/middleware.ts`, `packages/backend/convex/{schema,auth,auth.config,http,users}.ts`, `.github/workflows/`.
- `STATUS-2026-10-03.md` §3 (preview audit, 3 Oct).
- Issues #61 to #73, #82, #91 to #98, #105 to #111.
- Basic Memory `factory/` notes of 18 Sep, 30 Sep, 2 Oct and 3 Oct; Amit chat 2 Oct 15:24.
