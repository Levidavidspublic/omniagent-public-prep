# Template conformance

One repo `omniagent`, three apps sharing `packages/core` and the provider seam.

## Shared

| | |
|---|---|
| Uses | `packages/backend` (Convex: accounts, billing/SKU flags, ciphertext) · `packages/core` (usecases + provider seam) · `packages/ui` · `packages/config` |
| Must not touch from a shell | Seam signatures · CI invariants (including check **names**) · auth · another app's shell · Inkling adapter · store submission config |
| Per-shell code allowed | Adapters only: PWA install prompt, APK file handling, TestFlight build config, camera, file picker, notifications, audio capture |
| Backend-less profile | Not used — both Spice and Work need Convex from V0.1 |
| Two-app change | `packages/core` providers, E2EE crypto, MoR checkout, gateway rule engine → `backend-change` label |

## Spice adds

Nano-GPT / Featherless / Runware / pinned-endpoint adapters · age gate + allowlist · credits ledger · drama state machine in `packages/core` · C2PA step · Take It Down queue.

Inference gateway is **off-template on Railway**.

## Work adds

Nano-GPT and Featherless text adapters · a new HF **Endpoints** adapter file · turn meter + cap use-case in `core` · Deep Research ration scheduler · E2EE vault crypto (shared with Spice) · the adult-tolerant MoR checkout.

No images, no video, no community chat, no Inkling.

## Multi-app amendment (template §11)

The template names one `apps/web` and one `apps/mobile`. OmniAgent needs three products × two shells.

**Intended:** `apps/spice-web`, `apps/spice-mobile`, `apps/work-web`, `apps/work-mobile`. Provider/base chatbot is a placeholder — no shell this fortnight.

§11 steps 3–4 run once **per shell**: one Vercel project and one EAS identity per app, not per repo. The existing "no `apps/*` imports another `apps/*`" rule keeps Spice's adult layer out of Work and the SFW base.

See `docs/TEMPLATE_STATE.md` for current vs intended tree.

## CI names (do not rename)

Cloned from `tempo-rhythm`: `Typecheck` · `Lint` · `Test` · `Scans (forbidden-tech, ram-only-audit, design-tokens)` · `Third-party notices (TF-OSS-00)` · `E2E (Playwright)`.
