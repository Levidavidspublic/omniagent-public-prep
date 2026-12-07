// Whop (cards) with plain fetch and node:crypto. Facts from docs.whop.com, read 2026-11-10:
//   Webhooks follow the Standard Webhooks spec. Signed string: `{webhook-id}.{webhook-timestamp}.{raw body}`,
//   HMAC-SHA256, key = the bytes of the whole `ws_...` secret (not base64-decoded),
//   header `webhook-signature: v1,<base64>`, reject timestamps more than 5 minutes off.
//   GET  /api/v1/variants/{plan_...}       public; initial_price, renewal_price, currency, billing_period
//   POST /api/v1/checkout_configurations   Bearer key; variant_id, metadata, redirect_url -> purchase_url
// Field names depend on the API version, so the version date is always sent.

import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentStatus } from "../noir/store.ts";

export const WHOP_API = "https://api.whop.com/api/v1";
export const WHOP_VERSION_DATE = "2026-11-07";
const TOLERANCE_SECONDS = 5 * 60;

export type WhopHeaders = { id: string | null; timestamp: string | null; signature: string | null };

/** True when one of the `v1,<base64>` signatures in the header matches the raw body. */
export function verifyWhopWebhook(
  rawBody: string,
  headers: WhopHeaders,
  secret: string,
  nowMs: number
): boolean {
  const { id, timestamp, signature } = headers;
  if (!(id && timestamp && signature && secret)) {
    return false;
  }
  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds) || Math.abs(nowMs / 1000 - seconds) > TOLERANCE_SECONDS) {
    return false;
  }
  const expected = createHmac("sha256", secret)
    .update(`${id}.${timestamp}.${rawBody}`, "utf8")
    .digest();
  for (const part of signature.split(" ")) {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) {
      continue;
    }
    const given = Buffer.from(value, "base64");
    if (given.length === expected.length && timingSafeEqual(given, expected)) {
      return true;
    }
  }
  return false;
}

/** Whop event type mapped onto our own states; null for events we do not act on. */
export function mapWhopEvent(type: unknown): PaymentStatus | null {
  switch (type) {
    case "payment.succeeded":
    case "membership.activated":
      return "paid";
    case "membership.deactivated":
      return "failed";
    case "payment.pending":
    case "payment.authorized":
    case "payment.requires_action":
      return "confirming";
    case "payment.failed":
    case "payment.canceled":
      return "failed";
    case "refund.created":
      return "refunded";
    default:
      return null;
  }
}

export type WhopEntitlement = {
  eventId: string;
  userId: string;
  planId: string;
  active: boolean;
  eventType: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Public plans that may be purchased through our checkout. */
export function whopPlanIds(value: string | undefined): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(planIdLooksValid)
    ),
  ];
}

/** Read only the fields needed to grant access; unrecognised payloads fail closed. */
export function whopEntitlement(
  eventId: string,
  payload: unknown,
  allowedPlans: readonly string[]
): WhopEntitlement | null {
  if (!eventId || !payload || typeof payload !== "object") {
    return null;
  }
  const event = payload as { type?: unknown; data?: unknown };
  if (typeof event.type !== "string" || !event.data || typeof event.data !== "object") {
    return null;
  }
  const data = event.data as Record<string, unknown>;
  const metadata = (data.metadata ??
    (data.payment as Record<string, unknown> | undefined)?.metadata) as
    | Record<string, unknown>
    | undefined;
  const userId = metadata?.insforge_user_id;
  const plan =
    data.plan_id ?? (data.plan as Record<string, unknown> | undefined)?.id ?? metadata?.plan_id;
  const state = mapWhopEvent(event.type);
  if (typeof userId !== "string" || !UUID.test(userId) || typeof plan !== "string") {
    return null;
  }
  const activates = state === "paid" && allowedPlans.includes(plan);
  // Lifecycle revocation must still work after a plan is removed from checkout.
  // A failed second payment is not proof that an existing membership ended.
  const deactivates = event.type === "membership.deactivated";
  if (!(activates || deactivates)) {
    return null;
  }
  return { eventId, userId, planId: plan, active: activates, eventType: event.type };
}

/** Our order id travels in the checkout metadata; refunds carry it one level down. */
export function whopOrderId(data: unknown): string | null {
  const record = data as {
    metadata?: { order_id?: unknown };
    payment?: { metadata?: { order_id?: unknown } };
  } | null;
  const direct = record?.metadata?.order_id ?? record?.payment?.metadata?.order_id;
  return typeof direct === "string" ? direct : null;
}

export type WhopPrice = {
  planId: string;
  amount: number;
  currency: string;
  /** Days between charges; null for a one-time price. */
  periodDays: number | null;
};

function planIdLooksValid(planId: string): boolean {
  return /^plan_[A-Za-z0-9]+$/.test(planId);
}

/**
 * Reads a plan's price from Whop. Null when the plan cannot be read or carries
 * no price: the page then shows OPEN instead of a number.
 */
export async function whopPlanPrice(
  planId: string,
  fetcher: typeof fetch = fetch
): Promise<WhopPrice | null> {
  if (!planIdLooksValid(planId)) {
    return null;
  }
  try {
    const response = await fetcher(`${WHOP_API}/variants/${planId}`, {
      headers: { "Api-Version-Date": WHOP_VERSION_DATE },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    } as RequestInit);
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as {
      initial_price?: unknown;
      renewal_price?: unknown;
      currency?: unknown;
      billing_period?: unknown;
    };
    const renewal = Number(data.renewal_price);
    const initial = Number(data.initial_price);
    const amount = Number.isFinite(renewal) && renewal > 0 ? renewal : initial;
    if (!Number.isFinite(amount) || amount <= 0 || typeof data.currency !== "string") {
      return null;
    }
    const period = Number(data.billing_period);
    return {
      planId,
      amount,
      currency: data.currency.toLowerCase(),
      periodDays: Number.isFinite(period) && period > 0 ? period : null,
    };
  } catch {
    return null;
  }
}

export type WhopConfig = { apiKey: string; accountId: string; fetcher?: typeof fetch };

/** Creates a hosted checkout for one plan and returns the URL to send the buyer to. */
export async function createWhopCheckout(
  config: WhopConfig,
  input: {
    planId: string;
    userId?: string;
    orderId?: string;
    checkoutId?: string;
    returnUrl: string;
  }
): Promise<string | null> {
  if (!planIdLooksValid(input.planId) || (!input.userId && !input.orderId)) {
    return null;
  }
  const fetcher = config.fetcher ?? fetch;
  const response = await fetcher(`${WHOP_API}/checkout_configurations`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
      "Api-Version-Date": WHOP_VERSION_DATE,
      "Idempotency-Key":
        input.checkoutId ?? input.orderId ?? `omniagent-${input.userId}-${input.planId}`,
    },
    body: JSON.stringify({
      account_id: config.accountId,
      variant_id: input.planId,
      metadata: input.orderId
        ? { order_id: input.orderId, plan_id: input.planId }
        : { insforge_user_id: input.userId, plan_id: input.planId },
      redirect_url: input.returnUrl,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { purchase_url?: unknown };
  return typeof data.purchase_url === "string" && data.purchase_url.startsWith("https://")
    ? data.purchase_url
    : null;
}
