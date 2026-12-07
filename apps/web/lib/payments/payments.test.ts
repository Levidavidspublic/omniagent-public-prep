import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { coinById, coinName, COINS } from "./coins.ts";
import {
  ipnSignature,
  mapNowStatus,
  nextStatus,
  toNumber,
  toTime,
  verifyIpn,
} from "./nowpayments.ts";
import {
  formatPrice,
  isMonthly,
  parsePlan,
  TIERS,
  TRIAL_PRICE_USD,
  whopVariableFor,
} from "./plans.ts";
import { mapWhopEvent, verifyWhopWebhook, whopEntitlement, whopOrderId, whopPlanIds } from "./whop.ts";

// Test-only values. They are not real keys.
const IPN_SECRET = "test-ipn-secret";
const WHOP_SECRET = "ws_test-only-not-a-real-secret";

// The payment notification example from the NOWPayments API docs, keys in the order they send them.
const IPN_BODY = {
  payment_id: 5077125051,
  parent_payment_id: null,
  invoice_id: null,
  payment_status: "finished",
  pay_address: "address",
  payin_extra_id: null,
  price_amount: 1,
  price_currency: "usd",
  pay_amount: 0.015,
  actually_paid: 0.015,
  pay_currency: "ltc",
  order_id: "oa_000000000000000000000000",
  order_description: "OmniAgent trial",
  purchase_id: "6084744717",
  outcome_amount: 0.0149,
  outcome_currency: "ltc",
  payment_extra_ids: null,
  fee: { currency: "ltc", depositFee: 0.0001, withdrawalFee: 0, serviceFee: 0 },
};

function sortedDeep(value: unknown): unknown {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortedDeep((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

test("NOWPayments: a body signed the documented way verifies", () => {
  const raw = JSON.stringify(IPN_BODY);
  const signature = createHmac("sha512", IPN_SECRET)
    .update(JSON.stringify(sortedDeep(IPN_BODY)))
    .digest("hex");
  assert.equal(ipnSignature(IPN_BODY, IPN_SECRET), signature);
  assert.equal(verifyIpn(raw, signature, IPN_SECRET), true);
  assert.equal(verifyIpn(raw, signature.toUpperCase(), IPN_SECRET), true);
  // The body may arrive with other spacing: the signature is over the sorted JSON, not the bytes.
  assert.equal(verifyIpn(JSON.stringify(IPN_BODY, null, 2), signature, IPN_SECRET), true);
});

test("NOWPayments: anything else is refused", () => {
  const raw = JSON.stringify(IPN_BODY);
  const signature = ipnSignature(IPN_BODY, IPN_SECRET);
  assert.equal(verifyIpn(raw, signature, "another-secret"), false);
  assert.equal(verifyIpn(raw, null, IPN_SECRET), false);
  assert.equal(verifyIpn(raw, "", IPN_SECRET), false);
  assert.equal(verifyIpn(raw, signature, ""), false);
  assert.equal(verifyIpn(raw, "zz", IPN_SECRET), false);
  assert.equal(verifyIpn(raw, `${signature}00`, IPN_SECRET), false);
  assert.equal(verifyIpn("not json", signature, IPN_SECRET), false);
  assert.equal(verifyIpn("[1,2]", signature, IPN_SECRET), false);
  const tampered = JSON.stringify({ ...IPN_BODY, order_id: "oa_111111111111111111111111" });
  assert.equal(verifyIpn(tampered, signature, IPN_SECRET), false);
  const paidMore = JSON.stringify({ ...IPN_BODY, payment_status: "finished", actually_paid: 99 });
  assert.equal(verifyIpn(paidMore, signature, IPN_SECRET), false);
});

test("NOWPayments: only `finished` is paid, and an order never moves backwards", () => {
  assert.equal(mapNowStatus("finished"), "paid");
  for (const status of ["confirming", "confirmed", "sending"]) {
    assert.equal(mapNowStatus(status), "confirming");
  }
  assert.equal(mapNowStatus("partially_paid"), "underpaid");
  assert.equal(mapNowStatus("failed"), "failed");
  assert.equal(mapNowStatus("expired"), "expired");
  assert.equal(mapNowStatus("refunded"), "refunded");
  assert.equal(mapNowStatus("waiting"), "waiting");
  assert.equal(mapNowStatus("something new"), "waiting");
  assert.equal(nextStatus("waiting", "confirming"), "confirming");
  assert.equal(nextStatus("confirming", "paid"), "paid");
  assert.equal(nextStatus("paid", "waiting"), "paid");
  assert.equal(nextStatus("paid", "confirming"), "paid");
  assert.equal(nextStatus("paid", "expired"), "paid");
  assert.equal(nextStatus("paid", "refunded"), "refunded");
  assert.equal(nextStatus("confirming", "waiting"), "confirming");
});

test("NOWPayments: numbers and dates are read defensively", () => {
  assert.equal(toNumber("0.015"), 0.015);
  assert.equal(toNumber(1), 1);
  assert.equal(toNumber("abc"), null);
  assert.equal(toNumber(null), null);
  assert.equal(toTime("2026-11-10T16:00:00.000Z"), Date.parse("2026-11-10T16:00:00.000Z"));
  assert.equal(toTime("soon"), null);
  assert.equal(toTime(5), null);
});

function whopHeaders(body: string, seconds: number, secret = WHOP_SECRET, id = "msg_1") {
  const signature = createHmac("sha256", secret)
    .update(`${id}.${seconds}.${body}`)
    .digest("base64");
  return { id, timestamp: String(seconds), signature: `v1,${signature}` };
}

test("Whop: a Standard Webhooks signature over id.timestamp.body verifies", () => {
  const body = JSON.stringify({ type: "payment.succeeded", data: { id: "pay_1" } });
  const now = 1_800_000_000_000;
  const headers = whopHeaders(body, now / 1000);
  assert.equal(verifyWhopWebhook(body, headers, WHOP_SECRET, now), true);
  // Several signatures may be listed; one match is enough.
  const rotated = { ...headers, signature: `v1,AAAA ${headers.signature}` };
  assert.equal(verifyWhopWebhook(body, rotated, WHOP_SECRET, now), true);
});

test("Whop: wrong secret, changed body, old timestamp or missing headers are refused", () => {
  const body = JSON.stringify({ type: "payment.succeeded", data: { id: "pay_1" } });
  const now = 1_800_000_000_000;
  const headers = whopHeaders(body, now / 1000);
  assert.equal(verifyWhopWebhook(body, headers, "ws_another-test-only-value", now), false);
  assert.equal(verifyWhopWebhook(`${body} `, headers, WHOP_SECRET, now), false);
  assert.equal(verifyWhopWebhook(body, { ...headers, id: "msg_2" }, WHOP_SECRET, now), false);
  assert.equal(verifyWhopWebhook(body, headers, WHOP_SECRET, now + 6 * 60 * 1000), false);
  assert.equal(verifyWhopWebhook(body, headers, WHOP_SECRET, now - 6 * 60 * 1000), false);
  assert.equal(verifyWhopWebhook(body, { ...headers, signature: null }, WHOP_SECRET, now), false);
  assert.equal(verifyWhopWebhook(body, { ...headers, timestamp: "soon" }, WHOP_SECRET, now), false);
  assert.equal(
    verifyWhopWebhook(body, { ...headers, signature: "v2,abc" }, WHOP_SECRET, now),
    false
  );
  assert.equal(verifyWhopWebhook(body, headers, "", now), false);
});

test("Whop: events map onto our states and carry our order id in the metadata", () => {
  assert.equal(mapWhopEvent("payment.succeeded"), "paid");
  assert.equal(mapWhopEvent("payment.pending"), "confirming");
  assert.equal(mapWhopEvent("payment.failed"), "failed");
  assert.equal(mapWhopEvent("refund.created"), "refunded");
  assert.equal(mapWhopEvent("membership.activated"), "paid");
  assert.equal(mapWhopEvent("membership.deactivated"), "failed");
  assert.equal(whopOrderId({ metadata: { order_id: "oa_1" } }), "oa_1");
  assert.equal(whopOrderId({ payment: { metadata: { order_id: "oa_2" } } }), "oa_2");
  assert.equal(whopOrderId({ metadata: { order_id: 7 } }), null);
  assert.equal(whopOrderId(null), null);
});

test("Whop: plan mapping accepts configured plans and binds metadata to an InsForge user", () => {
  const plans = whopPlanIds(" plan_alpha,invalid,plan_beta,plan_alpha ");
  assert.deepEqual(plans, ["plan_alpha", "plan_beta"]);
  const event = {
    type: "membership.activated",
    data: {
      plan_id: "plan_beta",
      metadata: { insforge_user_id: "123e4567-e89b-42d3-a456-426614174000" },
    },
  };
  assert.deepEqual(whopEntitlement("evt_fixture", event, plans), {
    eventId: "evt_fixture",
    userId: "123e4567-e89b-42d3-a456-426614174000",
    planId: "plan_beta",
    active: true,
    eventType: "membership.activated",
  });
  assert.equal(whopEntitlement("evt_fixture", event, ["plan_other"]), null);
});

test("Whop: removed plans can be revoked, while payment failure cannot revoke membership", () => {
  const metadata = { insforge_user_id: "123e4567-e89b-42d3-a456-426614174000" };
  const deactivated = {
    type: "membership.deactivated",
    data: { plan_id: "plan_retired", metadata },
  };
  assert.deepEqual(whopEntitlement("evt_off", deactivated, []), {
    eventId: "evt_off",
    userId: metadata.insforge_user_id,
    planId: "plan_retired",
    active: false,
    eventType: "membership.deactivated",
  });
  assert.equal(
    whopEntitlement(
      "evt_failed",
      { type: "payment.failed", data: { plan_id: "plan_current", metadata } },
      ["plan_current"]
    ),
    null
  );
});

test("plans: one decided price (the $1 trial); every tier reads its price from Whop", () => {
  assert.equal(TRIAL_PRICE_USD, 1);
  assert.equal(TIERS.length, 6);
  assert.equal(parsePlan("trial"), "trial");
  assert.equal(parsePlan("tier-3"), "tier-3");
  assert.equal(parsePlan("50"), null);
  assert.equal(parsePlan(undefined), null);
  assert.equal(whopVariableFor("trial"), "WHOP_PLAN_ID_TRIAL");
  assert.equal(whopVariableFor("tier-6"), "WHOP_PLAN_ID_TIER_6");
  for (const tier of TIERS) {
    assert.equal("amount" in tier, false);
    assert.equal("price" in tier, false);
  }
  assert.equal(formatPrice({ amount: 20, currency: "usd", periodDays: 30 }), "$20");
  assert.equal(formatPrice({ amount: 19.5, currency: "usd", periodDays: 30 }), "$19.50");
  assert.equal(formatPrice({ amount: 20, currency: "eur", periodDays: 30 }), "20 EUR");
  assert.equal(isMonthly({ amount: 20, currency: "usd", periodDays: 30 }), true);
  assert.equal(isMonthly({ amount: 20, currency: "usd", periodDays: 365 }), false);
  assert.equal(isMonthly({ amount: 1, currency: "usd", periodDays: null }), false);
});

test("coins: four choices, and USDT always names its network", () => {
  assert.deepEqual(
    COINS.map((coin) => coin.id),
    ["btc", "eth", "usdt", "ltc"]
  );
  assert.equal(coinById("usdt")?.ticker, "usdttrc20");
  assert.equal(coinById("doge"), null);
  const usdt = coinById("usdt");
  const btc = coinById("btc");
  assert.ok(usdt && btc);
  assert.equal(coinName(usdt), "USDT (TRC20)");
  assert.equal(coinName(btc), "BTC");
});
