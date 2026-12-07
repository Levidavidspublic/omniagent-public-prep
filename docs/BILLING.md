# Billing

Source: `11-UNIT-ECONOMICS.md`. Assumption **A2** (adult processor 6 % + $0.30) is not a published rate — Stage 0 replaces it. **A3** age check $1.50 ÷ 12 = $0.125.

Payments: adult-tolerant MoR (unchosen) primary; Stripe billing-only where permitted; crypto USDC fallback. All money is taken web-side. No App Store, no Play.

Credits: dramas and premium media priced per credit, hard caps, **no overage**.

## Spice (text Nano-GPT Euryale @ $0.493/1M both ways; images Runware Seedream 4.5 @ $0.04 in this table; voice 200 min at Plus+)

| Tier | Text | Images | Voice | Total cost | Web 6%+$0.30 | Sideload |
|------|------|--------|-------|------------|--------------|----------|
| Spark $20 (600 turns, 30 img) | $0.68 | $1.20 | — | $2.23 | 81.4 % PASS | 88.9 % PASS |
| Plus $50 (1,000*, 75*) | $1.13 | $3.00 | $1.72 | $6.20 | 81.0 % PASS | 87.6 % PASS |
| Studio $75 (1,500*, 150*) | $1.70 | $6.00 | $1.72 | $9.77 | 80.6 % PASS | 87.0 % PASS |
| Scale $100 (2,000, 300) | $2.27 | $12.00 | $1.72 | $16.33 | 77.4 % PASS | 83.7 % PASS |
| Max $200 (4,000, 1,000) | $4.54 | $40.00 | $1.72 | $46.60 | 70.5 % PASS | 76.7 % PASS |

\* interpolated (A7). Every tier PASSES on both channels.

**Biggest lever:** image volume at $0.04 is 86 % of Max's cost. Max breaks 30 % at ≈3,400 images/mo, Scale at ≈1,800. **Z-Image-Turbo ($0.0006) is therefore the default**; Seedream/FLUX are opt-in credits. Max-tier video is UNKNOWN cost and excluded; Max has ≈$141 headroom.

Worst-channel 30 % floors: **$3.95 Spark · $25.99 Scale · $73.28 Max.**

Ladder snap to $20/$50/$100 (fold Studio into Scale) is `needs-amit`.

## Work (same model, 3,000 in / 600 out per turn, no images, no age check)

| Tier | Turns | Inference | Total cost | Web 6%+$0.30 |
|------|-------|-----------|------------|--------------|
| Starter $10 | 300 | $0.532 | $0.752 | 83.5 % PASS |
| VIP $30 | 900 | $1.597 | $1.817 | 86.9 % PASS |
| Unlimited $49.99 | 3,000 | $5.324 | $5.544 | 82.3 % PASS |

"'Unlimited' is only safe because 3,000 turns is a cap in disguise; true unlimited fails 30 % past ≈ 19,800 turns/mo (breaks even ≈ 28,000). Floor on web: **$9.13 for the 3,000-turn tier, $1.31 for Starter**."

Door price: cheap first month ($5 → $10). Annual ≈ 0.8× monthly. Free "Try" is SHOULD.

**Starter cap contradiction:** ECON prices 300 turns/mo; EVILASF says 10/day kills the product. `needs-amit`, then re-run §3.

Work has no `adult_ok` and no age-assurance vendor. Required instead: timestamped 18+ ToS acknowledgement · legal-minimum blocklist RULE · server-side turn/abuse caps · public ban list on the site.

## Provider / Infra (reference only — not a PRD)

Amit 10 Sep: Featherless/Sogni style, capped by **concurrency and model tier** ($20/$50/$100/$200/$500). Route / Cut ladders from PLAN are superseded when this becomes a PRD. Never sell Route 500 as five 8×H200 boxes. Cut 500 is open-weight only.
# Invite-beta Whop billing

Approved, signed-in testers use `/billing`; hosted checkout creation is server-side so the
InsForge user id can be placed in Whop metadata. Whop sends events to
`/api/webhooks/whop`. The handler verifies the Standard Webhooks headers before atomically
recording the event id and updating the private entitlement row.

Environment variable names: `NEXT_PUBLIC_WHOP_PLAN_IDS` (comma-separated, public),
`NEXT_PUBLIC_WHOP_CHECKOUT_BASE` (optional public checkout origin), `WHOP_API_KEY`,
`WHOP_ACCOUNT_ID`, `WHOP_WEBHOOK_SECRET`, `INSFORGE_BACKEND_URL`, and `INSFORGE_API_KEY`.

UNKNOWN: Whop's currently indexed official API reference does not document the legacy
`POST /api/v1/checkout_configurations` request used by the existing integration. Confirm
that endpoint and its metadata propagation in the Whop account before enabling billing.
The current official pages found during this change also did not expose webhook-signing
details; the handler preserves the repository's Standard Webhooks `id.timestamp.body`,
HMAC-SHA256 implementation, so the live Whop signature scheme remains UNKNOWN until a
real signed test delivery is verified.
