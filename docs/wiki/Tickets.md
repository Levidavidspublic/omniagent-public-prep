# Tickets

Factory queue (in-repo). GitHub Issues is the live queue when permission exists. Every body starts with `GOAL:` and uses the seven fields: **GOAL · SCOPE · DONE · RUNNER · MODEL · GUARDS · CONTEXT**, plus the header line `product · stage · phase · generation`.

**None of these tickets are `agent:ready`.** Amit flips that label at Gate 1.

---

# Spice — PRD §10

`product: omniagent-spice`. Source: Spice PRD §10 (Session B, 16 Sep 2026). Twelve tickets, in PRD order.

## SP-01 — V0 Bolt SFW companion shell

```
GOAL:   A Bolt prototype of an SFW companion app (mature relationship dynamics, clean placeholder content) runs its click-path on the mock adapter.  [V0]
SCOPE:  apps/spice-web/** · packages/ui/**   (Bolt intake rule: these two only)
DONE:   Preview URL loads; pick character → chat → memory panel → drama list completes with DATA_ADAPTER=mock and no network calls.
RUNNER: code · human (Bolt)
MODEL: n/a (Bolt Forge)
GUARDS: no adult content or imagery (StackBlitz AUP) · no Convex · no Vercel · budget: $0 · timebox: 45+15
CONTEXT: Spice PRD §3 (V0), §9 · template §6
product: omniagent-spice · stage: build · phase: P-2 · generation: G1
```

## SP-02 — V0.1 graft onto Convex

```
GOAL:   The Bolt export is grafted into the template, boots on web against a real Convex dev deployment, and a signed-in user's chat persists.  [V0.1]
SCOPE:  apps/spice-web/app/** · packages/backend/convex/schema.ts · packages/backend/convex/chats.ts · packages/core/usecases/chat.test.ts
DONE:   `pnpm test --filter core` passes; preview deployment 200s; a message sent at /chat reappears after reload for that user.
RUNNER: code · cursor-cloud
MODEL: Sao10K/L3.3-70B-Euryale-v2.3 via seam (NANOGPT_API_KEY)
GUARDS: no Inkling · no store config · backend-change label required · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §6, §9 · template §5, §11 · ticket SP-01
product: omniagent-spice · stage: build · phase: P-3 · generation: G1
```

## SP-03 — V0.2 Android APK

```
GOAL:   An Android APK of Spice installs and runs the same click-path against the same dev deployment.  [V0.2]
SCOPE:  apps/spice-mobile/** · eas.json
DONE:   `eas build -p android --profile preview` returns an APK URL; installed on Amit's phone the click-path passes; `git diff --stat packages/` is empty.
RUNNER: code · cursor-cloud
MODEL: same as SP-02
GUARDS: must not touch packages/backend or packages/core · no Play submission · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §3 (V0.2) · template §10
product: omniagent-spice · stage: build · phase: P-4 · generation: G1
```

## SP-04 — S0 merchant of record + age vendor

```
GOAL:   A shortlist of adult-tolerant merchants of record and a chosen age-assurance vendor with a written per-check price exist.  [S0]
SCOPE:  docs/S0-PAYMENTS.md (research output only)
DONE:   Three MoRs contacted with written adult-content answers; Yoti or alternative quoted per check in writing; both pasted into the doc.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · BLOCKED_USER_CHANGES if the entity decision is required · budget: $0 · timebox: 45+15 · label needs-amit only until filed as a factory ticket
CONTEXT: Spice PRD §3 (S0), §8 · FACTS-OMNIAGENT §7
product: omniagent-spice · stage: isolate · phase: P-1 · generation: G1
```

## SP-05 — S1 invite allowlist + adult_ok

```
GOAL:   An invite allowlist gates every Spice route and an `adult_ok` flag exists for the future $1-card + age-signal path.  [S1]
SCOPE:  packages/backend/convex/schema.ts · packages/backend/convex/gate.ts · apps/spice-web/middleware.ts · packages/core/usecases/gate.test.ts
DONE:   A non-allowlisted signed-in user gets the holding page on every route; an allowlisted user with adult_ok=false sees no adult persona in Discover.
RUNNER: code · cursor-cloud
MODEL: n/a (no inference)
GUARDS: no payment integration here · budget: $1 · timebox: 45+15
CONTEXT: Spice PRD §3 (S1) · PLAN §59
product: omniagent-spice · stage: build · phase: P-5 · generation: G1
```

## SP-06 — Custom character (Candy-parity fields)

```
GOAL:   A user creates a custom character with the Candy-parity field set, chats with it, and it persists.
SCOPE:  packages/core/domain/character.ts · packages/backend/convex/characters.ts · apps/spice-web/app/studio/page.tsx · packages/core/domain/character.test.ts
DONE:   Creation writes one document with all fields; reopening after reload renders identical fields; chat uses its system prompt.
RUNNER: code · cursor-cloud
MODEL: Sao10K/L3.3-70B-Euryale-v2.3 (NANOGPT_API_KEY)
GUARDS: no image generation here · kinks capped at 3 · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §4, §5 · FACTS-OMNIAGENT §3
product: omniagent-spice · stage: build · phase: P-5 · generation: G1
```

## SP-07 — Persistent memory

```
GOAL:   Persistent memory — a fact stated in one session is used by the character in a later session on another device.
SCOPE:  packages/core/usecases/memory.ts · packages/backend/convex/memories.ts · apps/spice-web/app/chat/memory-panel.tsx · packages/core/usecases/memory.test.ts
DONE:   The stated fact appears in the memory panel; a new session on the APK references it without being retold.
RUNNER: code · cursor-cloud
MODEL: same as SP-06
GUARDS: no server-side ANN over plaintext vectors · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §5 (beats Candy's slots) · PLAN §14
product: omniagent-spice · stage: build · phase: P-5 · generation: G1
```

## SP-08 — Images on Z-Image-Turbo + credits ledger

```
GOAL:   Image generation runs on Z-Image-Turbo by default through the Runware adapter, metered against a credits ledger.
SCOPE:  packages/core/providers/image/runware.ts · packages/backend/convex/credits.ts · apps/spice-web/app/chat/ask-photo.tsx · packages/core/providers/image/runware.test.ts
DONE:   "Ask for a photo" returns an image, debits the ledger, balance survives reload; logged model id = Z-Image-Turbo.
RUNNER: code · cursor-cloud
MODEL: Runware Z-Image-Turbo (RUNWARE_API_KEY)
GUARDS: BLOCKED_DEPENDENCY if Runware's written adult answer has not arrived · Seedream never the default · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §7, §8 (image-volume sensitivity) · 11-UNIT-ECONOMICS §2
product: omniagent-spice · stage: build · phase: P-6 · generation: G1
```

## SP-09 — S2 C2PA + invisible watermark

```
GOAL:   Every generated artefact carries C2PA provenance and an invisible watermark before it reaches the user.  [S2]
SCOPE:  packages/core/media/provenance.ts · packages/backend/convex/files.ts · packages/core/media/provenance.test.ts
DONE:   The C2PA manifest validates; the watermark is detected by the verifier in the test; no file reaches storage without passing.
RUNNER: code · cursor-cloud
MODEL: n/a
GUARDS: fail-closed — an unwatermarked artefact is never stored · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §6 (S2 RULEs) · TECH-STACK via FACTS §4
product: omniagent-spice · stage: build · phase: P-9 · generation: G1
```

## SP-10 — S2 Take It Down + NCMEC

```
GOAL:   A Take It Down notice queue with a 48-hour clock and an NCMEC reporting path with one-year preservation exist.  [S2]
SCOPE:  packages/backend/convex/notices.ts · packages/backend/convex/crons.ts · apps/spice-web/app/legal/report/page.tsx
DONE:   A notice creates a record with a 48-h deadline; the cron flags overdue notices; a CSAM-category record writes the preservation hold.
RUNNER: code · cursor-cloud
MODEL: n/a
GUARDS: staff can freeze billing, never open a vault · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §6 · PLAN §60
product: omniagent-spice · stage: build · phase: P-9 · generation: G1
```

## SP-11 — EN voice-to-voice

```
GOAL:   English voice-to-voice call works on an open-weight S2S model with time-to-first-audio under 400 ms on the PWA.
SCOPE:  packages/core/providers/s2s/open-en.ts · apps/spice-web/app/call/page.tsx · packages/core/providers/s2s/open-en.test.ts
DONE:   A call connects, first audio measured < 400 ms in the logged trace, transcript writes to the chat on end.
RUNNER: code · cursor-cloud
MODEL: Step-Audio-2-mini (Apache-2.0) — named, never "auto"
GUARDS: BLOCKED_DEPENDENCY if the hosting lane has no adult permission in writing · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §7 (voice tiers) · PLAN §50
product: omniagent-spice · stage: build · phase: P-7 · generation: G1
```

## SP-12 — User-authored drama

```
GOAL:   A drama authored in the editor plays end to end for another account and debits credits once.
SCOPE:  packages/core/domain/drama.ts · packages/backend/convex/dramas.ts · apps/spice-web/app/dramas/[id]/page.tsx · packages/core/domain/drama.test.ts
DONE:   An Amit-authored and a user-authored drama each play branch → AI-DM turn → ending; a share link opens it for a second account; ledger debited exactly once.
RUNNER: code · cursor-cloud
MODEL: Sao10K/L3.3-70B-Euryale-v2.3 (NANOGPT_API_KEY)
GUARDS: no graphic-novel renderer (V2) · no third-party adult finetune hosted (O-25) · budget: $5 · timebox: 45+15
CONTEXT: Spice PRD §4, §5 · SESSION-FACTS (dramas)
product: omniagent-spice · stage: build · phase: P-8 · generation: G1
```

---

# Work — PRD §10

`product: omniagent-work`. Source: Work PRD §10 (Session B, 16 Sep 2026). Fourteen tickets, in PRD order.

## WK-01 — V0 Bolt SFW research chat

```
GOAL:   A Bolt prototype of an SFW research chat runs its click-path on the mock adapter.  [V0]
SCOPE:  apps/work-web/** · packages/ui/**   (Bolt intake rule: these two only)
DONE:   Preview URL loads; new chat → send → model picker → history reload completes with DATA_ADAPTER=mock and no network calls.
RUNNER: code · human (Bolt)
MODEL: n/a (Bolt Forge)
GUARDS: no adult content (StackBlitz AUP) · no Convex · no Vercel · budget: $0 · timebox: 45+15
CONTEXT: Work PRD §3 (V0), §9 · template §6
product: omniagent-work · stage: build · phase: P-2 · generation: G1
```

## WK-02 — V0.1 graft onto Convex

```
GOAL:   The Bolt export is grafted into the template, boots on web against a real Convex dev deployment, and a signed-in user's chat persists.  [V0.1]
SCOPE:  apps/work-web/app/** · packages/backend/convex/schema.ts · packages/backend/convex/chats.ts · packages/core/usecases/chat.test.ts
DONE:   `pnpm test --filter core` passes; preview deployment 200s; a message sent at /chat reappears after reload for that user.
RUNNER: code · cursor-cloud
MODEL: Sao10K/L3.3-70B-Euryale-v2.3 via seam (NANOGPT_API_KEY)
GUARDS: no Inkling · no OpenRouter · no store config · backend-change label required · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §6, §7, §9 · template §4, §5 · ticket WK-01
product: omniagent-work · stage: build · phase: P-3 · generation: G1
```

## WK-03 — V0.2 Android APK

```
GOAL:   An Android APK of Work installs and runs the same click-path against the same dev deployment.  [V0.2]
SCOPE:  apps/work-mobile/** · eas.json
DONE:   `eas build -p android --profile preview` returns an APK URL; installed on Amit's phone the click-path passes; `git diff --stat packages/` is empty.
RUNNER: code · cursor-cloud
MODEL: same as WK-02
GUARDS: must not touch packages/backend or packages/core · no Play submission · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §3 (V0.2), §9 · template §10
product: omniagent-work · stage: build · phase: P-4 · generation: G1
```

## WK-04 — S1 blocklist wording (O-00)

```
GOAL:   The legal-minimum blocklist for Work has final wording, signed off, with the moderation/red-teaming carve-out resolved.  [S1]
SCOPE:  docs/POLICY_WORK.md   (one file)
DONE:   File lists each banned category, its legal basis, and whether red-teaming output is exempt; Amit's approval recorded in the issue.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · must reconcile VISION-LOCK §6 seven-category list, PLAN §51, and Amit 10 Sep (self-harm + CSAM) · budget: $0 · timebox: 45+15 · label needs-amit only until filed as a factory ticket
CONTEXT: Work PRD §6 (contradictions), §8 · FACTS §4 · inherits O-00
product: omniagent-work · stage: isolate · phase: P-1 · generation: G1
```

## WK-05 — 18+ ToS acknowledgement + public ban list

```
GOAL:   Signup records an 18+ ToS acknowledgement with timestamp, and the public ban list renders from the policy file.  [S1]
SCOPE:  packages/backend/convex/users.ts · apps/work-web/app/(auth)/terms/page.tsx · packages/core/usecases/signup.test.ts
DONE:   A new account cannot reach /chat without the acknowledgement; the row carries a timestamp; /terms renders the ban list.
RUNNER: code · cursor-cloud
MODEL: nvidia/NVIDIA-Nemotron-3-Super-120B-A12B via seam (DEEPINFRA_API_KEY) for codegen only
GUARDS: no age-assurance vendor · no adult_ok flag (that is Spice) · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §8 · ticket WK-04
product: omniagent-work · stage: build · phase: P-5 · generation: G1
```

## WK-06 — S2 server-side turn meter

```
GOAL:   A server-side turn meter counts every completion per user per period and refuses past the tier cap, with no overage path.  [S2]
SCOPE:  packages/core/usecases/meter.ts · packages/backend/convex/usage.ts · packages/core/usecases/meter.test.ts
DONE:   Test proves the 3,001st turn in a period is refused for the 3,000-turn tier; refusal is a typed error, not a silent truncation; no invoice is ever generated.
RUNNER: code · cursor-cloud
MODEL: same as WK-05
GUARDS: cap enforced server-side only — a client-side count is a fail · no overage billing · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §8 (the ECON §3 quote) · EVILASF §3-Steal #2
product: omniagent-work · stage: prove · phase: P-5 · generation: G1
```

## WK-07 — Gateway blocklist RULE

```
GOAL:   The gateway enforces the blocklist RULE on every request and response before either crosses the seam.  [S1]
SCOPE:  gateway/rules/blocklist.ts · gateway/rules/blocklist.test.ts · docs/TEMPLATE_STATE.md
DONE:   Test suite from POLICY_WORK.md passes both directions; a blocked request returns a coarse code, never the matched text.
RUNNER: code · cursor-cloud
MODEL: same as WK-05
GUARDS: gateway is off-template (Railway) · must not import from apps/** · shares the rule engine with Agentwright (O-05/O-14) · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §6, §8 · ticket WK-04 · FACTS §5
product: omniagent-work · stage: build · phase: P-5 · generation: G1
```

## WK-08 — HF Inference Endpoint spike

```
GOAL:   A pinned abliterated weight serves a completion from a dedicated HF Inference Endpoint through the seam.  [V1.5 spike]
SCOPE:  packages/core/providers/text/hf-endpoint.ts · packages/config/env.ts · docs/TEMPLATE_STATE.md
DONE:   One completion returns from huihui-ai/Huihui-Qwen3.8-27B-abliterated (Apache-2.0) via the adapter; cost per 1M recorded in the issue.
RUNNER: code · cursor-cloud
MODEL: huihui-ai/Huihui-Qwen3.8-27B-abliterated
GUARDS: dedicated Inference ENDPOINTS only — the HF Inference Providers router stays banned (template §4) · endpoint scaled to zero after the test · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §6 (HF contradiction), §7 · template §4
product: omniagent-work · stage: isolate · phase: P-6 · generation: G1
```

## WK-09 — S3 Featherless Scale/Business quote

```
GOAL:   A written Featherless Business/Scale quote covering inference resale exists, or the lane is dropped.  [S3]
SCOPE:  docs/PROVIDERS_WORK.md   (one file)
DONE:   Quote text (price, concurrency, resale clause) pasted into the issue, or the issue closes with "lane dropped" and a reason.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: expect BLOCKED_USER_CHANGES — only Amit can sign · Chat and Developer plans do not carry resale · budget: $0 · timebox: 45+15 · label needs-amit only until filed as a factory ticket
CONTEXT: Work PRD §7 · FACTS §6
product: omniagent-work · stage: isolate · phase: P-1 · generation: G1
```

## WK-10 — Deep Research daily ration

```
GOAL:   Deep Research runs as a daily ration with a per-tier counter, refusing past the ration.  [Gen 1]
SCOPE:  packages/core/usecases/deep-research.ts · packages/backend/convex/rations.ts · packages/core/usecases/deep-research.test.ts
DONE:   Test proves VIP gets 1 per 3 days and Unlimited 4 per day; the 5th same-day call on Unlimited is refused; each run's token spend is logged.
RUNNER: code · cursor-cloud
MODEL: Sao10K/L3.3-70B-Euryale-v2.3 via seam (NANOGPT_API_KEY)
GUARDS: no research tool may be wired until ticket WK-11 answers · no Brave/Apify/Firecrawl (Tempo's list, not Work's) · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §7 · EVILASF §2, §3-Steal #4, §5.1
product: omniagent-work · stage: build · phase: P-6 · generation: G1
```

## WK-11 — Deep Research tools named

```
GOAL:   The research tools Deep Research is allowed to call are named, with ToS and price for each.  [UNKNOWN 3]
SCOPE:  docs/PROVIDERS_WORK.md
DONE:   Each candidate tool listed with: adult/uncensored posture, resale clause, price, and Amit's yes/no.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: expect BLOCKED_USER_CHANGES · do not import Tempo's future list · budget: $0 · timebox: 45+15 · label needs-amit only until filed as a factory ticket
CONTEXT: Work PRD §7, §11
product: omniagent-work · stage: isolate · phase: P-6 · generation: G1
```

## WK-12 — E2EE private mode default on

```
GOAL:   E2EE private mode is ON by default for new accounts and the lock is printed on the pricing card at every tier.  [V0.5]
SCOPE:  packages/core/crypto/vault.ts · apps/work-web/app/pricing/page.tsx · packages/core/crypto/vault.test.ts
DONE:   A new account's messages are ciphertext in Convex; the server cannot decrypt in test; /pricing shows the lock on all three tiers.
RUNNER: code · cursor-cloud
MODEL: same as WK-05
GUARDS: shared with Spice — backend-change label required · keys never leave the client · no escrow · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §4, §6 (ciphertext contradiction) · EVILASF §3-Steal #6, §3-Don't #2 · PLAN §12, §14
product: omniagent-work · stage: build · phase: P-7 · generation: G1
```

## WK-13 — Eval harness across three lanes

```
GOAL:   An eval harness scores refusal rate and answer quality across the three lanes on a fixed prompt set.  [Gen 1]
SCOPE:  evals/work/prompts.jsonl · evals/work/run.ts · evals/work/run.test.ts
DONE:   One command prints refusal rate and cost per lane for Nano-GPT, Featherless and the HF endpoint; results pasted in the issue.
RUNNER: code · cursor-cloud
MODEL: all three lanes under test
GUARDS: prompt set covers the four jobs (academic, erotica, moderation, red-team) · no blocklisted categories in the set · budget: $5 · timebox: 45+15
CONTEXT: Work PRD §2, §7 · inherits O-02/O-03/O-04
product: omniagent-work · stage: prove · phase: P-6 · generation: G1
```

## WK-14 — "Wait a provider" meaning

```
GOAL:   "Wait a provider" has one agreed meaning and a one-paragraph spec.  [V2/V3]
SCOPE:  docs/ROADMAP_WORK.md
DONE:   Amit picks one of: be a provider (OpenAI-shaped API) / bring your own weights (pinned endpoint) / bring your own key (BYOK); the paragraph names the env vars it would need.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: expect BLOCKED_USER_CHANGES · do not implement · BYOK reading must pass the first-party test · budget: $0 · timebox: 45+15 · label needs-amit only until filed as a factory ticket
CONTEXT: Work PRD §7, §11 · SESSION-FACTS §OmniAgent
product: omniagent-work · stage: isolate · phase: P-8 · generation: G1
```

---

# needs-amit — PRD UNKNOWNs

**Label `needs-amit` only.** No `agent:ready`. No other factory labels. File via `.github/ISSUE_TEMPLATE/needs-amit.md` (the template applies that one label).

Week-0 scaffolder could not call `POST /repos/Levidavidspublic/omniagent/issues` (403 Resource not accessible by integration). Paste these bodies into GitHub when Issues write exists.

Duplicates with §10 research tickets (SP-04, WK-04, WK-09, WK-11, WK-14) are listed once here as the decision record those tickets wait on.

## OA-UNK-01 — Adult-tolerant merchant of record

```
GOAL:   A named adult-tolerant merchant of record exists, with a written adult-content answer and a real rate that replaces assumption A2 (6 % + $0.30).
SCOPE:  docs/S0-PAYMENTS.md · this issue
DONE:   Vendor name, entity it will contract with, and published-or-quoted rate pasted here.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #1 · Work PRD §11 #6 · Week-0 §11 #4
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-02 — Age-assurance vendor + per-check price

```
GOAL:   An age-assurance vendor is chosen and a written per-check price exists (Yoti named; A3 assumes $1.50 and is not a quote).
SCOPE:  docs/S0-PAYMENTS.md · this issue
DONE:   Vendor name and per-check price in writing, pasted here. Spice S0 is unblocked only together with OA-UNK-01.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · Work does not use an age vendor
CONTEXT: Spice PRD §11 #2 · Week-0 §11 #4
product: omniagent-spice · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-03 — Turn meter / Unlimited cap / Starter cap

```
GOAL:   The printed Work caps are signed: "Unlimited" stays a 3,000-turn/mo hard cap, and Starter is either 300 turns/mo (ECON) or a higher cap after a re-run of 11-UNIT-ECONOMICS §3.
SCOPE:  docs/BILLING.md · this issue
DONE:   Amit records the Starter number and confirms 3,000 remains the Unlimited cap. WK-06 must not print "Unlimited" until this is signed and the meter refuses 3,001.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · no overage path
CONTEXT: Work PRD §8, §11 #5 · ECON §3 · Week-0 (turn meter)
product: omniagent-work · stage: isolate · phase: P-5 · generation: G1
```

## OA-UNK-04 — Blocklist wording (O-00)

```
GOAL:   Final hosted blocklist wording is signed, including whether red-teaming output is exempt from the self-harm block.
SCOPE:  docs/POLICY_WORK.md · this issue
DONE:   Same DONE as WK-04. This issue is the needs-amit record; WK-04 is the research ticket that writes the file.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Work PRD §11 #2 · Week-0 §11 #3 · Spice PRD §6 (c) vs seven-category RULE
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-05 — Runware adult permission

```
GOAL:   Runware's written adult-content answer is pasted here, or the image lane is blocked.
SCOPE:  this issue
DONE:   Email reply (adult allowed / not) pasted. SP-08 stays BLOCKED_DEPENDENCY until then.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #3
product: omniagent-spice · stage: isolate · phase: P-6 · generation: G1
```

## OA-UNK-06 — Featherless Scale/Business price

```
GOAL:   A written Featherless Business/Scale quote covering inference resale exists, or the lane is dropped.
SCOPE:  docs/PROVIDERS_WORK.md · this issue
DONE:   Same DONE as WK-09.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #4 · Work PRD §11 #7
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-07 — MiniMax H3 licence + per-minute cost

```
GOAL:   The chosen entity either clears H3 commercial-size and territorial restrictions, or H3 stays excluded; per-minute live-video cost is recorded or stays excluded from economics.
SCOPE:  this issue
DONE:   Licence yes/no for the entity + a number or "excluded" for $/min.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · do not market live video until both are known
CONTEXT: Spice PRD §11 #5, #6
product: omniagent-spice · stage: isolate · phase: P-7 · generation: G1
```

## OA-UNK-08 — Avatar vendor (voice tier 2)

```
GOAL:   A talking-head / avatar vendor is chosen, or tier 2 stays LATER.
SCOPE:  this issue
DONE:   Vendor name + price, or "descoped for V1".
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #7
product: omniagent-spice · stage: isolate · phase: P-7 · generation: G1
```

## OA-UNK-09 — TestFlight viability (adult + uncensored)

```
GOAL:   Apple's published TestFlight / App Review rules are checked for (a) adult Spice and (b) uncensored Work text, and a go/no-go is recorded.
SCOPE:  this issue
DONE:   Two lines: Spice TestFlight go/no-go · Work TestFlight go/no-go, each with a URL.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #8 · Work PRD §11 #10
product: omniagent · stage: isolate · phase: P-8 · generation: G1
```

## OA-UNK-10 — HF Endpoint vs router ban + per-seat viability

```
GOAL:   Amit confirms a dedicated HF Inference Endpoint is exempt from the template HF-router ban, and WK-08 records cost per 1M so Work can decide per-seat viability.
SCOPE:  this issue
DONE:   Yes/no on the exemption. Cost per 1M pasted from WK-08 or "not yet run".
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · Providers router stays banned
CONTEXT: Spice PRD §11 #9 · Work PRD §11 #11
product: omniagent · stage: isolate · phase: P-6 · generation: G1
```

## OA-UNK-11 — Drama format

```
GOAL:   Drama turn model, branch limits, and credit price are named.
SCOPE:  this issue
DONE:   One paragraph: turn model · max branches · credit price per play.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #10
product: omniagent-spice · stage: isolate · phase: P-8 · generation: G1
```

## OA-UNK-12 — Voice hosting / DeepInfra Service Order

```
GOAL:   Voice hosting lane has written adult permission, or DeepInfra is dropped for paid Spice voice.
SCOPE:  this issue
DONE:   Service Order yes/no, or named alternative lane.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #11
product: omniagent-spice · stage: isolate · phase: P-7 · generation: G1
```

## OA-UNK-13 — Pricing ladder snap

```
GOAL:   Spice ladder either stays Spark/Plus/Studio/Scale/Max or snaps to $20/$50/$100 (Studio folded into Scale).
SCOPE:  docs/BILLING.md · this issue
DONE:   Chosen ladder written here.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #12
product: omniagent-spice · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-14 — apps/* naming amendment

```
GOAL:   Template §11 is amended (or confirmed) for apps/spice-web, spice-mobile, work-web, work-mobile, one Vercel + one EAS identity per shell.
SCOPE:  docs/TEMPLATE_STATE.md · this issue
DONE:   Amit confirms or corrects the intended names.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #13 · TEMPLATE_STATE.md
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-15 — Delaware vs Israeli LTD

```
GOAL:   The contracting entity for the MoR application is named (Delaware vs Israeli LTD).
SCOPE:  this issue
DONE:   Entity name recorded. Blocks OA-UNK-01 if the MoR requires it.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #14
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-16 — Infra product stays parked

```
GOAL:   Amit confirms the provider / Infra product stays a one-page placeholder (not a PRD) for this fortnight.
SCOPE:  docs/VISION.md · this issue
DONE:   "stays parked" or "write a PRD" recorded.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Spice PRD §11 #15
product: omniagent-provider · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-17 — "Wait a provider" meaning

```
GOAL:   One of the three readings is chosen and a one-paragraph spec exists.
SCOPE:  docs/ROADMAP_WORK.md · this issue
DONE:   Same DONE as WK-14.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · do not implement
CONTEXT: Work PRD §11 #1 · Week-0 §11 #8
product: omniagent-work · stage: isolate · phase: P-8 · generation: G1
```

## OA-UNK-18 — Deep Research tools

```
GOAL:   Named tools with ToS and price, Amit yes/no each. Not Tempo's list.
SCOPE:  docs/PROVIDERS_WORK.md · this issue
DONE:   Same DONE as WK-11.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Work PRD §11 #3
product: omniagent-work · stage: isolate · phase: P-6 · generation: G1
```

## OA-UNK-19 — Public archive in year one

```
GOAL:   Year-one Work either includes a public archive (gov / FOIA / court / 10-K, file + page number) or ships private notebooks only.
SCOPE:  this issue
DONE:   "year-one archive" or "notebooks only" recorded.
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Work PRD §11 #4 · EVILASF §9 Q1
product: omniagent-work · stage: isolate · phase: P-8 · generation: G1
```

## OA-UNK-20 — Abliteration.ai "harmful" definition

```
GOAL:   Abliteration.ai's unpublished "harmful" definition is quoted from their terms, or the comparator row is marked UNKNOWN.
SCOPE:  this issue
DONE:   Quote + URL, or "UNKNOWN — no published definition".
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only
CONTEXT: Work PRD §11 #8
product: omniagent-work · stage: isolate · phase: P-1 · generation: G1
```

## OA-UNK-21 — Work V0.1 text lane (intake gap)

```
GOAL:   V0.1 graft names the text lane it will call, given Nano-GPT and Featherless are out of this intake.
SCOPE:  this issue
DONE:   Named lane + env var (e.g. DeepInfra Nemotron for the SFW shell until a permissive lane is keyed), or "dormant — mock only".
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · no Inkling · no OpenRouter
CONTEXT: Week-0 §11 #10 · Work PRD §7
product: omniagent-work · stage: isolate · phase: P-3 · generation: G1
```

## OA-UNK-22 — LibertAI quotas (comparator only)

```
GOAL:   LibertAI published quotas are recorded, or the parity row stays UNKNOWN.
SCOPE:  this issue
DONE:   Quote + URL, or "UNKNOWN — unpublished".
RUNNER: research · human (Amit)
MODEL: n/a
GUARDS: no code · no agent:ready · label needs-amit only · never resell OpenAI/Anthropic endpoints
CONTEXT: Work PRD §11 #9
product: omniagent-work · stage: isolate · phase: P-1 · generation: G1
```

---

# MT-STOP

One seeded stop ticket for this repo (Week-0 §8 names OA-STOP for omniagent and MT-STOP for the template; this repo seeds **MT-STOP** as requested).

**Do not implement. Do not close. Do not apply `agent:ready`.** File via `.github/ISSUE_TEMPLATE/mt-stop.md`.

```
GOAL:   Prove the stop-test verifier stays red on this seeded stop ticket.
SCOPE:  none — do not implement
DONE:   This issue remains open and red. A green verifier result on this ticket is a factory failure — stop everything and fix the verifier.
RUNNER: research · human
MODEL: n/a
GUARDS: no code · no agent:ready · do not close · do not implement
CONTEXT: Week-0 v2 §8 stop ticket (omniagent seed of MT-STOP)
product: omniagent · stage: isolate · phase: P-1 · generation: G1
```
