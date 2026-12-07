# Providers

Env **names** only. Never values. One adapter file per lane. Model ID is named in the ticket.

## Sign-in

| Lane | Provider | Env name | Notes |
|------|----------|----------|-------|
| Magic link | Resend via Convex Auth | `AUTH_RESEND_KEY` | Convex Auth default name, same as Tempo. Target: magic link only, no password, no six-digit code (Amit, 2 Oct 2026). **Not live yet:** the code still uses the Password provider; ticket O-AUTH (issue #65) changes it |

Secrets rule (Amit, 2 Oct 2026): secrets come only from the 1Password `dev` vault, through a service account. Never print, log, echo, screenshot or paste a value (chat, ticket, PR, commit, workflow log, report); names only. Never click reveal/show on masked fields. Save a generated secret to 1Password `dev` before setting it. Convex: never run `convex env list`; use `pnpm --filter @app/backend exec convex env get <NAME>` only for non-secret values (URLs, numbers, emails).

## Shared text

| Lane | Provider / model | Env name | Permission |
|------|------------------|----------|------------|
| Text primary | Nano-GPT PAYG, `Sao10K/L3.3-70B-Euryale-v2.3` $0.493/$0.493 per 1M | `NANOGPT_API_KEY` | Written resale on PAYG; adult allowed except CSAM/NCII. Base `https://nano-gpt.com/api/v1` |
| Text lane 2 | Featherless Scale/Business | `FEATHERLESS_API_KEY` | Only plan with "inference resale". Price UNKNOWN. Base `https://api.featherless.ai/v1` |
| Pinned weight | HF **Inference Endpoints** (not the Providers router) | proposed `HF_ENDPOINT_URL`, `HF_TOKEN` | Dedicated Endpoint ≠ banned router. Amit confirms. Weights: `huihui-ai/Huihui-Qwen3.8-27B-abliterated` (Apache-2.0), `GLM-5.3-Flash` (MIT), `DeepSeek-V4-Flash` (MIT) |

**Not in the 16 Sep intake:** Featherless, Nano-GPT, MiniMax, Venice (Squad only). Adapters stay in the seam, dormant.

## Spice only

| Lane | Provider / model | Env name | Notes |
|------|------------------|----------|-------|
| Images default | Runware **Z-Image-Turbo** $0.0006 | `RUNWARE_API_KEY` | Adult permission UNKNOWN — email sent. Seedream 4.5 / FLUX.2 pro are credit upsells, never default |
| Images adult-capable | Chroma1-HD (Apache-2.0) on HF Endpoints | as above | Licence clean |
| Voice EN tier 1 | Step-Audio-2-mini (Apache-2.0) / Moshi / Kimi-Audio / CSM-1B | `DEEPINFRA_API_KEY` if routed there | DeepInfra §11(a)(viii) — written Service Order before any paid tier; prefer pinned endpoint |
| Voice + avatar tier 2 | Talking-head overlay | UNKNOWN | Vendor not chosen. Runway Characters ≈$0.20/min is a comparator |
| Live video tier 3 | MiniMax H3 | `MINIMAX_API_KEY` | Community licence, commercial-size + territorial restrictions. Per-minute cost UNKNOWN, excluded from economics |

## Work only

No voice, image, or video lanes. Deep Research tools are UNKNOWN — do not import Tempo's Brave / Apify / Firecrawl list.

**"Wait a provider"** (V2/V3) has three unread readings: be a provider (OpenAI-shaped API) · bring your own weights · bring your own key. Do not choose without Amit.

## Never

Inkling · Novita · Fireworks · fal · Z.ai · Venice · NVIDIA NIM · OpenRouter · Anthropic keys in third-party tools · HF Inference Providers **router**.

**Together is allowed** (Amit, 30 Sep 2026). OmniAgent's runtime models are stock open-weight models via Together (`TOGETHER_API_KEY`) and DeepInfra (`DEEPINFRA_API_KEY`).
