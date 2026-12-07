# OmniAgent: PRD (product requirements), 1 Nov 2026

> **Version:** 1 Nov 2026. Replaces the 3 Oct six-document-set PRD. The old text stays in git history (`git log -- docs/PRD.md`).
> **Written by:** Grok Bot (Scout Orchestrator), acting for Amit Levin as Division6066.
> **Marks:** **UNKNOWN** = no live system, official doc or vendor email confirms it. **OPEN** = only Amit can settle it. **(EXTRAPOLATED)** = the writer's fill, not Amit's decision.
> **Precedence:** Amit's dated words > vendor emails > the 21 Oct local PRD draft > this repo's 3 Oct PRD > research. Vendor emails beat web research. If this doc and the code disagree about what exists today, the code wins (`AGENTS.md`).
> **Stages:** **MVP** ships to the invited alpha. **Gen 1** is the full first generation. **Later** comes after Gen 1.
> Set: [TRD](TRD.md) · [App flow](APP-FLOW.md) · [UI brief](UI-BRIEF.md) · [Backend schema](BACKEND-SCHEMA.md) · [Roadmap](ROADMAP.md) · [Providers](PROVIDERS.md) · [Billing](BILLING.md) · [Unknowns](UNKNOWNS.md)

## 1. What OmniAgent is

- A private, invite-only adult AI assistant for research and work, with fictional companion personas behind their own access gate.
- It looks and works closest to Perplexity: streaming chat, citations, Deep Research, a model picker.
- It is also a model provider: open-weight base models plus a few unrestricted ones, served per call, and later an API.
- **Open-source models only.** Closed models are not served to users. The only closed-model use is task-specific decision models such as the Jev judge (Amit, 30 Oct).
- Its own brand and domain (`omniagent1.dev`). Never linked to Tempo's payment accounts (Amit, 24 Oct).
- Code is GPL-3.0 and shown on Amit's portfolio site (feature list, 29 Oct).

## 2. Hard lines (every tier, every test, never configurable)

1. Nothing involving minors. No sexualised text or images about minors. Age-control LoRAs (for example `Age_Slider`) stay blocked.
2. No sexual content about real, identifiable people. No real-person likeness or voice clone without written consent. Creator "digital twins" of real people are dropped.
3. Nothing illegal.
4. Age verification before any adult content (section 6).
5. Self-harm: no methods, a pointer to help, no lecture. Kept as a block (it has been in the blocks since Sep). Whether Amit keeps it is **OPEN** (feature list, 29 Oct); until he answers, the safer choice stays on.
6. Test characters are original, fictional adults only. Nothing explicit in tests.
7. Blocks run at system level, before and after the model, and return a coarse code, never the matched text.
8. No copy claims encryption, an enclave or a TEE until the design is done.

## 3. Access and accounts

| Feature | Stage | Source |
|---|---|---|
| Magic-link sign-in with Convex Auth + Resend (`AUTH_RESEND_KEY`). One email form for sign-in and sign-up. No password, no six-digit code, no OAuth. Clerk does not replace it | MVP | Amit, 2 Oct and 6 Oct |
| Invite-only alpha capped at 30 testers (`BETA_MAX_TESTERS=30`), unadvertised, noindex | MVP | 3 Oct PRD; 21 Oct PRD |
| Owner console: approve accounts, grant plans by hand, review block events | MVP | Amit, 5 Oct |
| Three pre-approved accounts (Amit, Hagai and a third friend) get the $500/month tier on preview, before sign-up. The addresses live in Convex config, not in this doc | MVP | Amit, 30 Oct 09:13 |
| Three access levels: Standard (default), Verified (age-checked), and the opt-in uncensored plan | MVP | Amit, 6 Oct and 26 Oct |
| 18+ checkbox at sign-up, linked to Terms and Privacy, stored with a timestamp | MVP | 3 Oct PRD |
| Legal pages Terms, Privacy, Cookies in English and Hebrew (drafts for a lawyer), plus delete account | MVP | 3 Oct PRD |
| Every Convex function checks the caller | MVP | 3 Oct PRD |
| Sign-up approval by email when sign-ups open | Gen 1 | 3 Oct PRD |
| Turnstile on sign-up | Gen 1 | 3 Oct PRD (#63) |

## 4. Features by stage

### MVP
- Streaming chat with saved history that survives a reload.
- Model picker. Amit picks the exact models in one config (Convex settings, never hard-coded). A missing provider shows "not connected", never a silent switch.
- Default model: GLM 5.3 Flash at medium reasoning. "Think hard" = GLM 5.3 at high reasoning (Amit, 22 Oct).
- Citations beside answers, with source cards and the quoted line.
- Classic Deep Research: step timeline, saved reports, a library.
- Council (stretch): 2 to 3 models answer, rank each other, a chair merges.
- Persona Discover page with search and categories (Verified users).
- Each persona has its own memory and an editable SOUL.md.
- Memory controls: view, forget one, forget all, export.
- Two persona modes: companion or tutor (public figures allowed, non-sexual), and an adult option (fictional adults only) (Amit, 25 Oct).
- English live voice that shares the thread and memory with text (section 7.4).
- Images in chat through Runware, with `safety.checkContent` on every request.
- Week-1 rented 24GB GPU for voice, image and video models, shared by all users (section 7.3).
- Plans and payments (section 8).
- English and Hebrew, dark and light, reduced motion.
- Server-side turn cap per user. The value is **UNKNOWN**.

### Gen 1
- Persona Studio: create an original fictional adult persona.
- Chat controls: relationship and roleplay modes, regenerate, clone, reset, delete.
- Group persona chat.
- Photos in chat and a collection, opt-in, off by default.
- Short character video clips. Voice with a talking avatar.
- Agent abilities and coaching: personas do real tasks (Manus or Perplexity style) and give gentle push-back.
- Mini dramas, long dramas, visual novels, choose-your-own-adventure, AI-DM campaigns.
- Mixture of models, and notebooks over the user's own files.
- API key and CLI from the $50 plan.
- "Bring your own provider account" sign-in. Featherless OAuth was first in line; Featherless is deferred, so the first provider is **UNKNOWN**.
- Capability list, so a persona can't invent a button, call or purchase that doesn't exist.
- Creator programme: about 100 creators get 3 months free, plus an affiliate link.

### Later
- Live video chat with a character (top plan only). AI-character live streams.
- Long-form video (OpenMontage + ffmpeg).
- Drama marketplace and web graphic novels.
- Amit's own fine-tuned and uncensored builds on custom hosts.
- End-to-end encrypted memory (Signal or Proton style). Gen 1 memory is plain server-side.
- Open-sourced models and datasets.

### OPEN (stage not set by Amit)
- **Improvement setting (Amit, 27 Nov 2026):** In OmniAgent and Tempo Flow, learning from a user's own use and sharing data are both off by default. Users can switch the setting on for 20% more inference quota (see section 5). Anonymised data is used to improve the global harness and for post-training, with the aim of improving answers and token efficiency per model.
  - Present a clear consent screen before enabling the setting.
  - Anonymise the data before storage.
  - Honour switching the setting off immediately.
  - Cover learning and data sharing in the privacy policy.
- Connectors through Executor (V2 on 20 Sep, core on 5 Oct).
- Graph memory (Graphify-style) and agent memory ("Hindsight").
- Hebrew voice.
- Visual style: Broadsheet black-and-white with deep green (28 Oct) or the PRD's lime.
- One app with a switch, or two apps.
- Which Candy features are in scope (the Grok Bot clean-room study is reference only).

## 5. Plans (tiers)

- Flat monthly plans: **$20, $50, $100, $150, $200, $500**, capped by jobs at once and by model tier (Amit, 10 Sep and 23 Sep).
- A **$1 trial**, then a tier. No free plan (Amit, 22 Oct). The trial length is 3 days (Amit, 24 Oct).
- What the $100, $150 and $200 plans add: **OPEN**.
- How heavy models use up a plan (Kimi K3 costs about 15× GLM 5.3 Flash): **OPEN**. A cap on jobs at once does not cap token cost.
- Users who switch on the improvement setting receive **20% more inference quota**. Amit covers the additional inference cost (27 Nov 2026).
- Manual premium grants for people Amit approves (Amit, 5 Oct).
- Paid tiers are not live. The tickets for them are written now; testing each tier's experience comes later.
- Live charges, including the $1 trial: whether any live charge happens in MVP is **OPEN** (Amit to decide). No live charge until the merchant of record, legal entity and KYC (section 6, UNKNOWN) and the age check are settled.

## 6. Age verification and payments

- **Age check:** Didit, for the uncensored plan and any adult content (proposed 6 Oct; MVP in the 29 Oct feature list). Amit's final yes on Didit: **UNKNOWN**.
- **Payments are crypto.** Uncensored features require crypto payment (Amit, 30 Oct 14:23).
- **No RevenueCat.** RevenueCat is Tempo's only (Amit, 30 Oct 14:23).
- Crypto processor: NOWPayments (Amit, 24 Oct) and CoinGate (proposed 6 Oct). Which one ships first: **OPEN**.
- Whop: chosen as main on 26 Oct, before the 30 Oct "crypto" decision. Whop wrote (7 Oct) it judges a business by everything it sells. Whether Whop stays for the non-adult plans: **OPEN**.
- The repo still has Polar (web) and RevenueCat (mobile) mocks from the template. They are to be removed by ticket, not by hand.
- Merchant of record, legal entity and KYC: **UNKNOWN** (needed before a paid launch).

## 7. Models and provider routing

### 7.1 Routing rule
1. Any model **NanoGPT** or **Abliteration.ai** already serves comes from them.
2. **DeepInfra** fills text gaps only. DeepInfra Custom LLMs are text only (vLLM, up to 4 GPUs, native BF16/FP8, no GGUF).
3. **Image, video and voice** run on a rented **24GB GPU** (4090-class, under about $1 an hour), or on Runware for images.
4. No router that picks the host for us. No OpenRouter. No OpenAI API rates.
5. Model IDs live in Convex settings. Amit approves the model spreadsheet by hand before anything deploys on DeepInfra or Hyperbolic (Amit, 30 Oct 09:13).
6. If a host lets Amit upload a refusal-reduced build, his build runs there. If not, the host's own uncensored build, or the regular one.

### 7.2 Text providers

| Provider | Role | Status | Key name |
|---|---|---|---|
| NanoGPT | Main, pay-as-you-go | READY (email, 25 Oct): adult yes if lawful, resale yes, no content kept by default | `NANOGPT_API_KEY` |
| Abliteration.ai | Pay-as-you-go | READY (email, 29 Oct): paid product yes, 18+ yes, no prompts kept, no custom fine-tunes | `ABLITERATION_API_KEY` |
| DeepInfra | Backup, text only | READY for text (email, 5 Oct). Refusal-reduced builds, more GPUs, FP8/INT4 and custom media: asked 29 Oct, **UNKNOWN** | `DEEPINFRA_API_KEY` |
| Neuralwatt | Backup | Backup 3 in the 29 Oct provider outline; email date UNKNOWN | `NEURALWATT_API_KEY` |
| Featherless | Deferred | Deferred to next week; not listed (Amit, 30 Oct 14:15) | — |
| Together | — | **OPEN** (no answer; escalated 29 Oct) | — |
| Experiential Labs | — | **OPEN** (no answer) | — |
| Venice | — | Out: a competitor, not a supplier (Amit) | — |
| Nebius | — | Out for 18+ (no clear yes; resale needs written consent) | — |

### 7.3 Media and the 24GB GPU
- Amit wants a regular and an uncensored version each of LTX, Wan and MiniMax video, plus voice and image models, sized for an RTX 4090 (Amit, 29 Oct call).
- Fits a 24GB GPU (research, 29 Oct): LTX-2 / LTX-2.3 (FP8, text encoder offloaded), Z-Image Turbo, Wan 1.3B, Wan 14B FP8 with offload. MiniMax H3 only with an INT8 DiT plus offload (tight). Qwen-Image only quantised.
- MiniMax H3's licence excludes the EU, UK, Korea and US: **OPEN** whether it can be used at all.
- Image default: Runware (Z-Image Turbo is the cost default). Fictional adults only.
- GPU host: Hyperbolic rented GPU (READY, see section 9). SaladCloud is the backup once the adult flag is set. Hourly and monthly ceiling: **OPEN**.
- Which exact image, video and voice models go on the GPU: **OPEN** (Amit picks from his Hugging Face list).

### 7.4 Voice
- Architecture: a live voice layer talks with the user; tasks go through a queue to the backend text agent; results are read back in the persona's voice and posted to chat.
- Target: voice-to-voice reply in 300 ms or less (Amit's standard).
- Shortlist (research, 29 Oct):
  1. **Moshi** (Kyutai, full-duplex, ~200 ms, fits 24GB). Not abliterated.
  2. **MiniCPM-o 4.5** (full-duplex voice and vision, fits 24GB). Not uncensored.
  3. **Uncensored cascade:** streaming ASR + uncensored text LLM + Qwen3-TTS-0.6B or CosyVoice 3. Fully controllable; about 0.6 to 1 s (**UNKNOWN**), so it may miss 300 ms.
  - Also seen: Qwen2.5-Omni-7B abliterated (speech in and out), VoxCPM2.
- No hosted voice provider has confirmed adult use in writing. Hosted APIs (ElevenLabs, Cartesia, Ultravox) are moderated. Hume's APIs sunset on 13 Nov 2026.
- Whether voice stays in preview until a provider confirms: **OPEN**.

### 7.5 Models per tier
Amit has not set the per-tier model list (**OPEN**; he approves the spreadsheet). The candidates below are cleared by provider emails or the 29 Oct model check. The tier placement is **(EXTRAPOLATED)** from the routing rule and cost, not Amit's decision.

| Tier | Text candidates | Media |
|---|---|---|
| $20 | GLM 5.3 Flash (default), DeepSeek V4.1 Flash, MiMo V2.6 Flash | Runware images, capped |
| $50 | + GLM 5.3 ("think hard"), Qwen 3.8 27B uncensored, NanoGPT uncensored builds (`deepseek-v4.1-flash-uncensored`, `glm-5.3-flash-uncensored`, `mimo-v2.6-flash-uncensored`, `mimo-v2.6-flash-abliterated`), Abliteration.ai large-flash and large-v2 | + API key and CLI |
| $100 to $200 | + MiniMax M3, Nemotron 3 Ultra, Mistral Large 4 (licence bars model-as-a-service without a Mistral deal: **OPEN**) | + short video, voice |
| $500 | + Kimi K3, DeepSeek V4 Pro (0813) | + live video (Later) |

- NanoGPT says Kimi K3, K3.1 Pro, MiniMax M3.1 Flash and Qwen 3.8 Flash are not cleared for adult use by default. Regular plan only: **OPEN**.
- Sweep run 7 (30 Oct): Mistral Large 4 (Hebrew), Pika H3 Flex video adapters, Audio8-TTS-Realistic (no Hebrew), an uncensored DeepSeek MXFP4 GGUF (GGUF does not fit DeepInfra).
- Sweep run 8 (31 Oct): NVIDIA DeepSeek-V4.1-Flash-1017-NVFP4 (MIT, ~400 GiB, 4× GB300); TBC mischief 1 (Wan 2.2-based image-to-video API, closed weights, so out under the open-source rule unless Amit says otherwise).

## 8. Vendor emails (beat research)

- **Hyperbolic (29 Oct):** legal adult content is allowed on rented GPUs, but not on their hosted API. Own models inside a paid product: yes. Their API keeps no data by default.
- **ModelsLab (29 Oct):** the $149 plan's unlimited covers 2 Wan 2.2 video models and their in-house FLUX models. MiniMax isn't unlimited. The enterprise plan takes Amit's own image LoRAs. Media is kept 15 or 30 days.
- **SaladCloud (Josh):** own models and lawful adult content are fine once Salad sets the adult flag on Amit's organisation. Email date: **UNKNOWN**.
- **Together:** no answer yet. **OPEN**.
- **Experiential Labs:** no answer yet. **OPEN**.
- Earlier: NanoGPT (25 Oct), Abliteration.ai (29 Oct), DeepInfra (5 Oct), Runware (email: fictional adults yes; minors, public figures and real people without consent banned; media kept up to 7 days), WaveSpeed (28 Oct: safe-for-work only).

## 9. Environments

- Convex test: `first-duck-63` (preview `preview.omniagent1.dev`). Convex live: `outgoing-fennec-727`.
- Vercel project `omniagent`, domain `omniagent1.dev`. Live and production change only through the release step.
- Flow: `integration` → preview → `master`. Agents merge into `integration` when every gate passes.
- Code is written by mid-tier models only. No Opus or Fable for code.

## 10. Open items

| # | Item | State |
|---|---|---|
| O1 | Per-tier model list and the $100/$150/$200 contents | OPEN |
| O2 | Crypto processor (NOWPayments or CoinGate), and Whop's role | OPEN |
| O3 | Didit final yes and price | UNKNOWN |
| O4 | GPU host ceiling per hour and month; exact GPU models | OPEN |
| O5 | Voice model, and preview-only until a provider confirms | OPEN |
| O6 | Together, Experiential Labs replies | OPEN |
| O7 | Self-harm block kept | OPEN (kept on until answered) |
| O8 | Merchant of record, entity, KYC | UNKNOWN |
| O9 | One app or two | OPEN |
| O10 | Turn cap value | UNKNOWN |

## 11. Changes since the last PRD (3 Oct)

| # | Change | Source | Date |
|---|---|---|---|
| C1 | Clerk is not used; Convex Auth magic-link stays | Amit | 6 Oct |
| C2 | Positioning: research assistant + model provider + video back end; "Work/Spice" framing replaced | Amit | 6 Oct, 24 Oct |
| C3 | Open-source models only (closed only for decision models like Jev) | Amit | 30 Oct |
| C4 | NanoGPT is the main text provider; Abliteration.ai added; DeepInfra is text only | Amit; vendor emails | 24 to 29 Oct |
| C5 | Together moves from "allowed" (D-G, 30 Sep) to OPEN | No reply; escalated | 29 Oct |
| C6 | Featherless deferred to next week | Amit | 30 Oct 14:15 |
| C7 | Media and voice run on a rented 24GB GPU (4090-class) | Amit, call | 29 Oct |
| C8 | Voice shortlist: Moshi, MiniCPM-o 4.5, uncensored cascade | Research | 29 Oct |
| C9 | Default model GLM 5.3 Flash; "think hard" GLM 5.3 | Amit | 22 Oct |
| C10 | Plans $20 to $500, $1 trial (3 days), no free plan | Amit | 23 Sep, 22 Oct, 24 Oct |
| C11 | $500 tier for Amit, Hagai and the third friend, pre-approved on preview | Amit | 30 Oct 09:13 |
| C12 | Payments are crypto; no RevenueCat for OmniAgent | Amit | 30 Oct 14:23 |
| C13 | Didit (age check) and CoinGate (crypto) proposed | Scout proposal, Amit's ok UNKNOWN | 6 Oct |
| C14 | Amit approves the model spreadsheet before DeepInfra or Hyperbolic deploys | Amit | 30 Oct 09:13 |
| C15 | Hard lines add: no sexual content about real identifiable people, nothing illegal, age verification | Amit; file 13 | 29 Oct, 1 Nov |
| C16 | Vendor emails: Hyperbolic, ModelsLab, SaladCloud; Together and Experiential Labs OPEN | Emails via file 13 | 29 Oct; Salad UNKNOWN |
| C17 | Sweep runs 7 and 8 candidates added | Daily open-weight sweep | 30 Oct, 31 Oct |
| C18 | Features restaged into MVP / Gen 1 / Later (was MUST / SHOULD / AFTER V1) | 21 Oct PRD draft; 29 Oct feature list | 21 Oct, 29 Oct |
| C19 | Spice "runtime provider Together or DeepInfra" (D-A) replaced by the routing rule in 7.1 | Amit; emails | 24 to 30 Oct |

## 12. Sources

- This repo's `docs/PRD.md` at `de90ed9` (3 Oct six-document set).
- Amit's local PRD draft `Downloads\project-docs\omniagent\PRD.md` and `DECISIONS.md` (21 Oct).
- `Downloads\omniagent-grokbot-2026-10-29\` 02 feature list draft and 03 provider outline (29 Oct).
- Research files: OmniAgent model check, voice and media models, 24GB media repos (29 Oct).
- Scout's memory of Amit's decisions (6 Oct to 30 Oct), with dates as given above.
- File 13, "Grok Bot: Sunday jobs" (1 Nov), for the vendor emails and hard lines.
