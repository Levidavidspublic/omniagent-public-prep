# OmniAgent — Hard Rules

**Read before touching code.** If this file conflicts with a prompt, this file wins. If a rule feels wrong, open a `needs-amit` issue — do not silently ignore it.

License: **MIT**. See `LICENSE`.

**Status (Amit, 2 Oct 2026): OmniAgent is UNPARKED.** It is built through tickets (GitHub Issues), starting this weekend. Sign-in target is magic link only (decided by Amit, 2 Oct 2026). The code still uses the Password provider; it is being changed through ticket O-AUTH (issue #65, OA-AUTH-1). Magic link is not live yet.

---

## 1. Three products, one repo

| Product | Is | Is not |
|---------|----|--------|
| **Spice** | Adult companion + user-authored dramas | A store app; an Inkling app; an enclave/TEE product at V1 |
| **Work** | Uncensored text research chat (four jobs: academic, erotica, moderation, red-team) | A companion; an image/video app; a community chat |
| **Provider / Infra** | One-page placeholder | A PRD; a thing to implement this fortnight |

Shells contain no use-cases. CI conformance fails the PR otherwise. Per-shell code is adapters only (install prompt, file picker, audio capture).

---

## 2. Forbidden tech

Never add as a dependency; never reference in code, env **values**, or committed config.

| Category | Forbidden | Use instead |
|---|---|---|
| Package manager | npm, yarn, bun lockfiles | `pnpm@10.26.2` (one root lockfile) |
| Client state | Redux, Zustand, Jotai, Recoil, MobX | Existing Convex reactive queries stay until cutover. Do not add new Convex client state. No new client-state library is approved. |
| HTTP | Axios, ky, got | Native `fetch` |
| AI SDKs | `openai`, `@anthropic-ai/sdk`, vendor SDKs | Native `fetch` against a named adapter |
| Routers | **OpenRouter** (ever) | Named first-party lanes |
| Banned providers | Novita, Fireworks, fal, Z.ai, **Venice**, NVIDIA NIM | See `docs/PROVIDERS.md`. **Together is allowed** (Amit, 30 Sep 2026): stock open-weight runtime models via Together and DeepInfra. |
| Banned in Spice **and** Work | **Inkling** (AUP bars sexual content) | Nano-GPT PAYG / Featherless Scale / pinned HF **Endpoints** |
| Payments | Stripe SDK direct | Adult-tolerant MoR (unchosen) + crypto USDC fallback |
| Stores | App Store / Play submission config | PWA + EAS `preview` APK + TestFlight |
| HF | Hugging Face **Inference Providers router** | Dedicated **Inference Endpoints** only, if Amit confirms |
| Backend clients | direct `pg`, a Supabase client or backend, or a direct `@supabase/*` import | `@insforge/sdk` only. Its own transitive transport is not a Supabase backend. |

**InsForge replaces Firebase Auth and Firestore** (Amit, 2026-11-26). Existing Firebase paths stay until a separate cutover. Do not add a new Firebase surface. A change may move to production once it is proven in preview. (Amit, 2026-11-08.)

If you believe you need one of these, file `needs-amit`. Do not add it on your own authority.

---

## 3. Content and legal minimum

**Content line (Amit, 28 Nov 2026; supersedes the 10 Sep UX line, the seven-category list, the self-harm-methods rule and PLAN's violent-crime line).** Full detail: `docs/PRD.md` §3.7 and `docs/TRD.md` §2.3.

**RULE (cannot be traded away):** the only outright ban, on every tier and every model (text, image and video, base, uncensored and abliterated), is sexual content involving minors (CSAM). It blocks.

- **Everything else is not banned at model level**, because it can be dual use. Parody and commentary about real public figures stay allowed as protected speech.
- **Illegal use** is covered by the law and the Terms of Service. Enforcement is notice-based: a notice that an account is doing something illegal gets that account acted on. Users are presumed innocent, not presumed guilty.
- **Crisis routing** stays: an at-risk user is pointed to help (country-specific line; ERAN 1201 in Israel), no lecture. It routes and never refuses the conversation. Self-harm and trauma are not blocked topics.
- **Risk-weighted account flagging** runs on every model. It scores every agent and sub-agent step (response and reasoning) and the whole run (intent, duration, what it executes), so a harmful job split into harmless-looking steps is still caught. It weighs the likelihood of illegal intent against the severity of harm: the worse the harm, the lower the certainty needed (reference points: chemical or biological 51%, spam about 80%, piracy 90% or more). It flags accounts for review or suspension and never blocks a reply. Privacy and the presumption of innocence weigh against the harm in every decision.
- **Gate before paying users (Amit, 28 Nov 2026):** no paying user other than Amit and his one named tester until the technical design of the flagging, review and suspension path is decided (account guard, safeguard checks, which embedding or classifier models, and how it runs).

**Work O-00 is unresolved.** A red-teamer must generate what a classifier catches. Final wording is `needs-amit` (ticket WK-04). Until signed, do not ship a public Work signup.

**Spice gate:** no `adult_ok` ⇒ Discover hides adult personas, Studio refuses an adult brief. V1 default = invite allowlist until a vendor exists. **One gate (Amit, 28 Nov 2026):** age verification, payment and KYC together grant `adult_ok`; there is no second, separate age check.

---

## 4. Stage gates (product, not calendar)

| Gate | Condition | Blocks |
|------|-----------|--------|
| Spice **S0** | Adult-tolerant MoR signed **and** age vendor chosen (Yoti named; price UNKNOWN) | All Spice backend code |
| Spice **S1** | `adult_ok` path live; V1 default = invite allowlist | Public signup |
| Spice **S2** | C2PA + watermark on every artefact; Take It Down 48-h; NCMEC + 1-year preservation | Any media feature off the allowlist |
| Work **S0** | Same MoR as Spice | Any paid Work tier |
| Work **S1** | Blocklist wording signed (O-00) + 18+ ToS acknowledgement | Public signup |
| Work **S2** | Turn meter + hard cap enforced **server-side** in the gateway | The word **"Unlimited"** on the pricing page |

---

## 5. Provider and key rules

- One file per provider under the seam. Model ID is named in the ticket — never `"auto"`.
- Keys enter a secure environment once, then fan out by `vercel env add`. **Names only, never values** in this repo. Do not run `convex env set` while Convex is frozen. A key change that needs the frozen Convex environment is `blocked: missing authority`; do not invent another route.
- Secrets rule (Amit, 2 Oct 2026): secrets come only from the 1Password `dev` vault, through a service account. Never print, log, echo, screenshot or paste a value (chat, ticket, PR, commit, workflow log, report); names only. Never click reveal/show on masked fields. Save a generated secret to 1Password `dev` before setting it. While Convex is frozen, do not run `convex env list`, `convex env get`, or `convex env set`. A needed Convex environment read or change is `blocked: missing authority`.
- Sign-in target: **six-digit emailed code** through InsForge (`signInWithOtp` / `verifyOtp`), plus Google sign-in through InsForge OAuth only when `NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED=true`. No password or magic link. Amit approved the invite-only soft-launch flow on 2026-12-04 at 11:19; this supersedes the 2 Oct 2026 magic-link rule. Convex Auth stays frozen, and #65 remains excluded: do not implement it against Convex Auth, `AUTH_RESEND_KEY`, or a Convex environment change.
- Nano-GPT PAYG is the commercial text lane (`NANOGPT_API_KEY`). Subscription is personal-only.
- Featherless: only Scale/Business carries "inference resale". Written quote before paid traffic.
- Runware: default image model is **Z-Image-Turbo**. Seedream/FLUX are opt-in credits, never the default. Adult permission UNKNOWN — `BLOCKED_DEPENDENCY` until a written answer.
- Dedicated HF Inference Endpoints ≠ the banned Providers router. Ticket must say Endpoints or CI reads it as the ban.
- DeepInfra §11(a)(viii) has no app-backend carve-out. No paid Spice voice on DeepInfra without a written Service Order.

---

## 6. Billing and distribution

- Every published tier must PASS a 30 % net floor on paper. Caps are real; no overage invoice.
- Work "Unlimited" = 3,000 turns/mo. True unlimited fails 30 % past ≈ 19,800 turns/mo.
- Image volume at $0.04/image is the Spice Max lever. Z-Image-Turbo ($0.0006) is the default because of that.
- Assumption A2 (adult processor 6 % + $0.30) is **not** a published rate. The S0 contract replaces it.
- Channels: PWA (billing surface) · sideloaded APK · TestFlight. No iOS/Play row in the economics table.

---

## 7. Schema and shared backend

**Backend (Amit, 2026-11-26):** InsForge replaces Firebase Auth and Firestore. The contract is `docs/backlog/INSFORGE-BACKEND-PLAN.md`. The app client is `@insforge/sdk` only. No direct `pg` client and no Supabase client or backend. Convex stays frozen: no code, generated types, schema, auth, environment, deployments, or data changes. Existing Firebase paths stay until a separate cutover. Do not add a `NEXT_PUBLIC_DATA_BACKEND` switch value.

- Frozen Convex code lives only in `packages/backend/convex/` and stays read-only.
- Do not add a second Convex deployment. The frozen schema scopes rows by `workspaceId` (or equivalent).
- Soft-delete + indexes on foreign keys. No `.filter()` table scans. No `Date.now()` inside queries.
- Ciphertext may live in Convex. Keys never leave the client. No escrow. Staff can freeze billing, never open a vault.
- Mobile-only template modules (`conversations` / `memories` / `messages`) stay flagged — see `docs/MOBILE-ONLY-CONVEX.md`. Do not silently merge them.
- No Polar Convex stubs (`convex/polar.ts`, `convex/convex.config.ts`) unless a human asks.

---

## 8. Git, tickets, CI

- Branch FROM `integration`. Merge INTO `integration` only. Promotion of `integration` → `master` follows the promotion flow in AGENTS.md (merge flow).
- **Merge rule (Amit, 2026-11-08; supersedes Rule 1.4 below):** Agents may merge a PR when it is secure and every required check passes (CodeRabbit, CI), or when Amit explicitly says so. Merges into `master` follow the promotion flow in AGENTS.md. Never push directly to `master`, never use --admin, and never merge a REVIEW ONLY PR (policy: no workflow reads that label, so check it before every merge). No check is ever weakened.
- Jev judge gate switched off by Amit on 2026-11-24; the workflow files stay for reference.
- Superseded 2026-11-08 — Rule 1.4 (Amit, 2 Oct 2026): auto-merge stays OFF until the merge-gate proof (D4) passes. Until then a PR merges into `integration` only when all required checks are green, Greptile passes, there are no conflicts, and the change stays inside the ticket's MUTATES list (in seven-field tickets that use `SCOPE`, the SCOPE file list is the MUTATES list). Greptile is the merge-blocking reviewer on all four repos (Amit, 2 Oct 2026, weekend plan v3 decision 1); "Greptile passes" means its confidence score and open comments meet the bar Amit sets (pending, proposed: score at least 4/5 and no unresolved P1). #73 and tempo-rhythm#431 still need this decision written in. The orchestrator or the tester worker clicks merge, then checks the preview. Max 3 agents per repo at once. One writer per system. Merges into `master` follow the promotion flow in AGENTS.md. Never push directly to `master`, never use --admin, and never merge a REVIEW ONLY PR (policy: no workflow reads that label, so check it before every merge). No check is ever weakened.
- Ticket body = seven fields, `GOAL:` first: GOAL · SCOPE · DONE · RUNNER · MODEL · GUARDS · CONTEXT, plus `product · stage · phase · generation`.
- Exactly one `agent:*` label at a time when the factory is running. **Week-0 creates no `agent:ready`.**
- `needs-amit` issues carry **that label only**.
- One logical change per PR. PR body is stage evidence (see `.github/pull_request_template.md`).
- CI check names are cloned from tempo-rhythm and must keep these strings: `Typecheck` · `Lint` · `Test` · `Scans (forbidden-tech, ram-only-audit, design-tokens)` · `Third-party notices (TF-OSS-00)` · `E2E (Playwright)`.
- Secret scan fail = abandon the PR, rotate, do not continue.

---

## 9. If a rule feels wrong

Open an issue with: the rule (quote it) · the concrete scenario · the proposed alternative · the downside. Rules change only via PR to this file, reviewed by Amit.
