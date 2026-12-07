# Compute stages and rough numbers

Status: rough numbers, 4 Dec 2026. Sources: Amit's interview, Perplexity council rounds 2 and 3, provider emails, Perplexity Deep Research on providers.

Labels:
- **GUIDELINE**: Amit's rule of thumb. Not fact-checked.
- **EXTRAPOLATED**: an estimate, not a measurement.
- **UNKNOWN**: not confirmed.

The PRD is not changed by this page.

## Verdict

- Stay on APIs for bulk tokens now.
- Self-host when paying users can cover always-on GPUs under the 50% rule. Self-hosting also unlocks day-one models, Amit's own post-trained models and the client-side safety layer.
- Don't self-host to beat API token prices. At today's uncensored API prices, a fully loaded box only ties (EXTRAPOLATED).
- The first rented unit is **2 B200s on one host**. The production unit is **4 B200s on one host**.
- Buy hardware only when the buy rule clears.

## Fixed rules

- 50% of each plan's price goes to that user's compute (GUIDELINE).
- $20 / $50: chat only, app and web only.
- $100 / $200 / $500: agentic work, API and CLI, media API, own post-trained models.
- The $500 plan carries about $250 of compute.
- **Buy rule:** buy when 3 months of gross profit ≥ hardware + 1 year of hosting. Take a loan. Keep cloud GPUs for bursts.
- **End goal:** a micro data center of about 10 Fury-class boxes.

## Stages

```
STAGE 1  APIs (now)
  text: Refuseless, Silk (API backend, written yes)
  media: Hyperbolic GPUs, started per request
        |
        |  paying users cover a 2-GPU box, or a model you need is unservable
        v
STAGE 2  First rented unit: 2x B200 on one host
  lab and fast-deploy lane; DeepSeek V4.1 Flash runs on TP2
        |
        |  measured peak concurrency fills the pair
        v
STAGE 3  Production unit: 4x B200 on one host (+1 GPU for media)
  add units in steps of 2 or 4 GPUs; spill peaks to APIs
        |
        |  3 months of gross profit >= hardware + 1 year of hosting
        v
STAGE 4  Own hardware in colocation (Israel)
  GB300 stations one at a time, or HGX past about 4-5 boxes
```

## Rental prices (checked 4 Dec 2026)

| Item | Price | Per month, always on |
|---|---|---|
| Beam B200, on-demand (8x machines) | $11.33 / GPU-h | ~$8,270 per GPU |
| Beam B300, on-demand (8x machines) | $14.79 / GPU-h | ~$10,800 per GPU |
| Market 1-year reserved median, B200 | $4.68 / GPU-h | ~$3,420 per GPU |
| Market 1-year reserved median, B300 | $6.75 / GPU-h | ~$4,930 per GPU |
| Beam spot (not plannable) | B200 $4.31, B300 $1.89 | — |
| Beam reserved | quote only | UNKNOWN |

Beam's Developer plan caps an account at 5 GPUs. The Team plan ($89/month) lifts the cap to 50.

## Units and users covered (EXTRAPOLATED)

The Beam figures multiply the 8x machine's per-GPU rate by the GPU count. Beam has not confirmed a 2x or 4x B200 machine price, so these costs and the user counts from them are provisional.

| Unit | Monthly cost | Users on $500 that cover it |
|---|---|---|
| 2x B200, Beam on-demand | ~$16,500 | ~66 |
| 2x B200, reserved median | ~$6,800 | ~27 |
| 4x B200, Beam on-demand | ~$33,000 | ~132 |
| 4x B200, reserved median | ~$13,700 | ~55 |

What a unit serves:
- **4x B200, DeepSeek V4.1 Flash:** about 64 concurrent requests at 67 tok/s (Lambda benchmark; its prompt and reply lengths are UNKNOWN here and may be shorter than agentic use, so this is not a capacity guarantee), or about 84 users at 55 tok/s (NVIDIA Dynamo, EXTRAPOLATED).
- **4x B200, GLM 5.3 Flash:** about 56 users at 51 tok/s.
- **1x B200:** cannot serve the agentic lane.

## Speed targets

- Chat: very fast. Runs on ~30B models (Inkling Nano, Qwen 27B class).
- Agentic: a slow start is fine, then a steady ~40 tok/s.
- Don't chase 80 tok/s. In NVIDIA's test, pushing V4.1 to 82 tok/s took the p90 time to first token from 3 s to 90 s.

## Grouping rules

- One model needs 1, 2, 4 or 8 GPUs on the **same host**. Tensor parallel over 3 or 5 GPUs fails: the models have 64 attention heads.
- Beam rents whole 1x, 2x, 4x or 8x machines. Separate machines have no NVLink.
- Amit's "5 GPUs" = 4 for the big model + 1 for image and video.

## Buying (EXTRAPOLATED)

- **Smallest buyable units:**
  - GB300 station, 1 box: Supermicro $92,887, HP ZGX Fury $132,000.
  - HGX B200 and HGX B300: 8 GPUs only.
- **Buy rule thresholds:**
  - 1 Supermicro box ≈ 132 users on $500.
  - 1 HP box ≈ 184 users on $500.
  - 10 boxes ≈ 1,820–1,940 users on $500.
- **Linking:** NVIDIA officially supports only 2 linked stations. 3 or more need a 400G switch ($13k–52k).
- **Space and power:** 10 Furies need two racks. An HGX B300 peaks near 20 kW, more than a 16 kW rack.
- **Israel colocation:** no published price per kW. Estimates run $125–435/kW/month. Written quotes needed.

## Adult content (from provider emails and policies, 4 Dec 2026)

Vendor email replies win over policy reading.

| Answer | Providers |
|---|---|
| Yes, in writing | Hyperbolic (rented GPUs only, not its API) · Featherless (dedicated AMD MI325, full-time) · SaladCloud (consumer GPUs, media lane) · InstaBox (send a product description before launch) · Silk (API backend) |
| Allowed by policy silence, no written answer yet | Beam · CoreWeave · DeepInfra |
| Unclear | Nebius (Sales must decide) · Modal · Trooper |
| No | Vast.ai · RunPod · Together · Fireworks · Lambda · Hetzner |

New lead: Inference.net explicitly allows fictional adult content on approved models. It is what Lyber uses.

## Risks

- A whale running 24/7 costs ~$394/month at Beam's on-demand price, over the $250 budget.
- Peaks need API spillover: cold starts on big models take 3–17 minutes.
- SSD parking works for 30B models. vLLM sleep mode in CPU RAM is faster. 400B+ models must stay resident.

## Open

- Beam: adult-content answer, multi-GPU B200 on one host, reserved price. Form filled, not yet sent.
- Featherless: MI325 price and pilot. Traffic estimate drafted, not yet sent.
- Nebius: written determination. Their form needs a business email.
- Israeli colocation quotes.
- Peak concurrency per subscriber, to be measured first.
- Test runs: Beam load test, cold start after 24 h.
