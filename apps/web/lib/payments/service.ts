import { newOrderId } from "@/lib/noir/ids";
import type { NoirStore, PaymentAdvance, PaymentRecord } from "@/lib/noir/store";
import {
  type CoinId,
  coinById,
  createInvoice,
  createInvoicePayment,
  getPayment,
  mapNowStatus,
  minimumInFiat,
  type NowConfig,
  type NowPayment,
  toNumber,
  toTime,
} from "@/lib/payments/nowpayments";
import {
  type PlanId,
  type Price,
  TIERS,
  TRIAL_PLAN,
  TRIAL_PRICE_USD,
  whopVariableFor,
} from "@/lib/payments/plans";
import { whopPlanPrice } from "@/lib/payments/whop";

// Secrets are read by name from the environment and never logged or returned.

export function nowConfig(): NowConfig | null {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  return apiKey ? { apiKey } : null;
}

export function nowIpnSecret(): string | null {
  return process.env.NOWPAYMENTS_IPN_SECRET || null;
}

export function whopConfig(): { apiKey: string; accountId: string } | null {
  const apiKey = process.env.WHOP_API_KEY;
  const accountId = process.env.WHOP_ACCOUNT_ID;
  return apiKey && accountId ? { apiKey, accountId } : null;
}

export function whopWebhookSecret(): string | null {
  return process.env.WHOP_WEBHOOK_SECRET || null;
}

export function whopPlanId(plan: PlanId): string | null {
  return process.env[whopVariableFor(plan)] || null;
}

/** The price of a plan, or null while it is OPEN. Only the trial's price lives in code. */
export async function priceOf(plan: PlanId): Promise<Price | null> {
  if (plan === TRIAL_PLAN) {
    return { amount: TRIAL_PRICE_USD, currency: "usd", periodDays: null };
  }
  const planId = whopPlanId(plan);
  if (!planId) {
    return null;
  }
  const price = await whopPlanPrice(planId);
  return price
    ? { amount: price.amount, currency: price.currency, periodDays: price.periodDays }
    : null;
}

export type TierPrice = { id: PlanId; price: Price | null; cardReady: boolean };

/** Prices for the six tiers, each OPEN unless its Whop plan carries one. */
export async function tierPrices(): Promise<TierPrice[]> {
  const card = whopConfig() !== null;
  return Promise.all(
    TIERS.map(async (tier) => {
      const price = await priceOf(tier.id);
      return { id: tier.id, price, cardReady: card && price !== null };
    })
  );
}

export type CryptoProblem = "closed" | "plan" | "coin" | "too-small" | "down";

export type CryptoResult =
  | { ok: true; order: PaymentRecord }
  | { ok: false; problem: CryptoProblem };

function blank(
  id: string,
  plan: PlanId,
  visitor: string,
  price: Price,
  now: number
): PaymentRecord {
  return {
    id,
    provider: "nowpayments",
    plan,
    status: "created",
    providerStatus: null,
    visitorHash: visitor,
    priceAmount: price.amount,
    priceCurrency: price.currency,
    payCurrency: null,
    payAmount: null,
    payAddress: null,
    payExtraId: null,
    invoiceId: null,
    paymentId: null,
    expiresAt: null,
    paidAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Starts a crypto order: checks the coin can carry the amount, creates the
 * invoice (with its own IPN callback URL) and the payment for the chosen coin,
 * and stores the order. Nothing is charged here; the buyer still has to send.
 */
export async function startCryptoOrder(
  store: NoirStore,
  input: { plan: PlanId; coin: CoinId; visitor: string; origin: string; now: number }
): Promise<CryptoResult> {
  const config = nowConfig();
  const coin = coinById(input.coin);
  if (!coin) {
    return { ok: false, problem: "coin" };
  }
  const price = await priceOf(input.plan);
  if (!price) {
    return { ok: false, problem: "plan" };
  }
  if (!config) {
    return { ok: false, problem: "down" };
  }
  const order = blank(newOrderId(), input.plan, input.visitor, price, input.now);
  try {
    const minimum = await minimumInFiat(config, {
      payCurrency: coin.ticker,
      payoutCurrency: process.env.NOWPAYMENTS_PAYOUT_CURRENCY || coin.ticker,
      fiat: price.currency,
    });
    if (price.amount < minimum) {
      return { ok: false, problem: "too-small" };
    }
    const description = input.plan === TRIAL_PLAN ? "OmniAgent trial" : `OmniAgent ${input.plan}`;
    const invoice = await createInvoice(config, {
      priceAmount: price.amount,
      priceCurrency: price.currency,
      orderId: order.id,
      description,
      ipnUrl: `${input.origin}/api/webhooks/nowpayments`,
      returnUrl: `${input.origin}/checkout?order=${order.id}`,
    });
    const payment = await createInvoicePayment(config, {
      invoiceId: String(invoice.id),
      payCurrency: coin.ticker,
      description,
    });
    if (!payment.pay_address) {
      return { ok: false, problem: "down" };
    }
    const ready: PaymentRecord = {
      ...order,
      status: "waiting",
      providerStatus: payment.payment_status ?? "waiting",
      payCurrency: coin.id,
      payAmount: toNumber(payment.pay_amount),
      payAddress: payment.pay_address,
      payExtraId: payment.payin_extra_id ?? null,
      invoiceId: String(invoice.id),
      paymentId: String(payment.payment_id),
      expiresAt: toTime(payment.expiration_estimate_date),
    };
    await store.createPayment(ready);
    return { ok: true, order: ready };
  } catch {
    return { ok: false, problem: "down" };
  }
}

/** What a NOWPayments payment object says, in our terms. */
function advanceFrom(payment: NowPayment, now: number): PaymentAdvance {
  return {
    status: mapNowStatus(payment.payment_status),
    providerStatus: typeof payment.payment_status === "string" ? payment.payment_status : null,
    now,
  };
}

/**
 * Applies a verified IPN body to its order. The amount and currency must be the
 * ones we asked for. The status change is made first, in one transaction against
 * the stored record, and it is safe to repeat; the delivery is then kept for
 * audit. So a retry after any failure finishes the job instead of being skipped.
 */
export async function applyNowNotification(
  store: NoirStore,
  body: NowPayment,
  now: number
): Promise<"updated" | "unchanged" | "unknown" | "mismatch"> {
  const order = typeof body.order_id === "string" ? await store.getPayment(body.order_id) : null;
  if (!order || order.provider !== "nowpayments") {
    return "unknown";
  }
  const amount = toNumber(body.price_amount);
  const currency =
    typeof body.price_currency === "string" ? body.price_currency.toLowerCase() : null;
  if (amount !== order.priceAmount || currency !== order.priceCurrency) {
    return "mismatch";
  }
  const result = await store.advancePayment(order.id, advanceFrom(body, now));
  const eventId = `${String(body.payment_id)}_${String(body.payment_status)}_${String(body.actually_paid ?? "")}`;
  await store.recordEvent(order.id, eventId.replace(/[^A-Za-z0-9_.-]/g, "-"), {
    provider: "nowpayments",
    paymentId: String(body.payment_id),
    status: String(body.payment_status),
    actuallyPaid: toNumber(body.actually_paid),
    receivedAt: now,
  });
  return result?.changed ? "updated" : "unchanged";
}

const REFRESH_AFTER_MS = 30_000;

/**
 * Asks NOWPayments for the current state of an order that is still in flight.
 * A safety net for notifications that never arrive (a preview URL behind a login
 * cannot receive them). At most once every 30 seconds per order.
 */
export async function refreshCryptoOrder(
  store: NoirStore,
  order: PaymentRecord,
  now: number
): Promise<PaymentRecord> {
  const inFlight =
    order.status === "waiting" || order.status === "confirming" || order.status === "underpaid";
  const config = nowConfig();
  if (!(inFlight && config && order.paymentId) || now - order.updatedAt < REFRESH_AFTER_MS) {
    return order;
  }
  try {
    const payment = await getPayment(config, order.paymentId);
    const result = await store.advancePayment(order.id, advanceFrom(payment, now));
    if (result?.changed) {
      return result.record;
    }
    // Nothing new: only note when we last asked, so the next poll waits its 30 seconds.
    await store.updatePayment(order.id, { updatedAt: now });
    return { ...(result?.record ?? order), updatedAt: now };
  } catch {
    return order;
  }
}
