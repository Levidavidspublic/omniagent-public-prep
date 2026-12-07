// NOWPayments (crypto) with plain fetch and node:crypto. Facts from the official
// API docs (documenter.getpostman.com/view/7907941/2s93JusNJt, read 2026-11-10):
//   POST /v1/invoice           x-api-key; price_amount, price_currency, order_id, ipn_callback_url
//   POST /v1/invoice-payment   iid, pay_currency -> pay_address, pay_amount, expiration_estimate_date
//   GET  /v1/min-amount        currency_from, currency_to, fiat_equivalent
//   GET  /v1/payment/:id       current payment_status
//   IPN: header x-nowpayments-sig = HMAC-SHA512 (hex) of the JSON body with sorted keys.
// Money is final only at `finished`.

import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentStatus } from "../noir/store.ts";

export const NOWPAYMENTS_API = "https://api.nowpayments.io/v1";
export const IPN_SIGNATURE_HEADER = "x-nowpayments-sig";

export { nextStatus } from "../noir/store.ts";
export { COINS, type CoinId, coinById } from "./coins.ts";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** The docs' own `sortObject`: every object (arrays included) is rebuilt with sorted keys. */
function sortLikeDocs(value: Json): Json {
  if (value && typeof value === "object") {
    const source = value as Record<string, Json>;
    const sorted: Record<string, Json> = {};
    for (const key of Object.keys(source).sort()) {
      sorted[key] = sortLikeDocs(source[key] as Json);
    }
    return sorted;
  }
  return value;
}

/** Same, but arrays stay arrays. The docs do not say which form their signer uses for arrays. */
function sortKeepingArrays(value: Json): Json {
  if (Array.isArray(value)) {
    return value.map(sortKeepingArrays);
  }
  if (value && typeof value === "object") {
    const sorted: Record<string, Json> = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = sortKeepingArrays(value[key] as Json);
    }
    return sorted;
  }
  return value;
}

function hmacHex(text: string, secret: string): string {
  return createHmac("sha512", secret).update(text, "utf8").digest("hex");
}

/** Signature of a body the way the docs' Node sample computes it. */
export function ipnSignature(body: Json, secret: string): string {
  return hmacHex(JSON.stringify(sortLikeDocs(body)), secret);
}

function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length || !/^[0-9a-f]+$/i.test(a)) {
    return false;
  }
  return timingSafeEqual(Buffer.from(a.toLowerCase(), "hex"), Buffer.from(b.toLowerCase(), "hex"));
}

/**
 * True when `signature` is a valid HMAC of the raw body under the IPN secret.
 * The two documented sort orders are both accepted; each is a full HMAC, so
 * accepting either does not make a forgery easier.
 */
export function verifyIpn(rawBody: string, signature: string | null, secret: string): boolean {
  if (!(signature && secret)) {
    return false;
  }
  let parsed: Json;
  try {
    parsed = JSON.parse(rawBody) as Json;
  } catch {
    return false;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return false;
  }
  const candidates = [
    JSON.stringify(sortLikeDocs(parsed)),
    JSON.stringify(sortKeepingArrays(parsed)),
    JSON.stringify(parsed, Object.keys(parsed).sort()),
  ];
  return candidates.some((text) => sameHex(signature.trim(), hmacHex(text, secret)));
}

/** NOWPayments' payment_status mapped onto our own states. Unknown words stay "waiting". */
export function mapNowStatus(status: unknown): PaymentStatus {
  switch (status) {
    case "finished":
      return "paid";
    case "confirming":
    case "confirmed":
    case "sending":
      return "confirming";
    case "partially_paid":
      return "underpaid";
    case "failed":
      return "failed";
    case "expired":
      return "expired";
    case "refunded":
      return "refunded";
    default:
      return "waiting";
  }
}

export type NowConfig = { apiKey: string; fetcher?: typeof fetch };

export class NowError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "NowError";
    this.status = status;
  }
}

async function call<T>(config: NowConfig, path: string, init?: RequestInit): Promise<T> {
  const fetcher = config.fetcher ?? fetch;
  const response = await fetcher(`${NOWPAYMENTS_API}${path}`, {
    ...init,
    headers: { "x-api-key": config.apiKey, "content-type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!response.ok) {
    const message = (data as { message?: unknown } | null)?.message;
    throw new NowError(
      response.status,
      typeof message === "string" ? message.slice(0, 200) : "request failed"
    );
  }
  return data as T;
}

export type NowInvoice = { id: string; invoice_url?: string };

export function createInvoice(
  config: NowConfig,
  input: {
    priceAmount: number;
    priceCurrency: string;
    orderId: string;
    description: string;
    ipnUrl: string;
    returnUrl: string;
  }
): Promise<NowInvoice> {
  return call<NowInvoice>(config, "/invoice", {
    method: "POST",
    body: JSON.stringify({
      price_amount: input.priceAmount,
      price_currency: input.priceCurrency,
      order_id: input.orderId,
      order_description: input.description,
      ipn_callback_url: input.ipnUrl,
      success_url: input.returnUrl,
      cancel_url: input.returnUrl,
    }),
  });
}

export type NowPayment = {
  payment_id: string | number;
  payment_status?: string;
  pay_address?: string;
  pay_amount?: number | string;
  pay_currency?: string;
  payin_extra_id?: string | null;
  expiration_estimate_date?: string;
  actually_paid?: number | string;
  price_amount?: number | string;
  price_currency?: string;
  order_id?: string;
};

export function createInvoicePayment(
  config: NowConfig,
  input: { invoiceId: string; payCurrency: string; description: string }
): Promise<NowPayment> {
  return call<NowPayment>(config, "/invoice-payment", {
    method: "POST",
    body: JSON.stringify({
      iid: input.invoiceId,
      pay_currency: input.payCurrency,
      order_description: input.description,
    }),
  });
}

export function getPayment(config: NowConfig, paymentId: string): Promise<NowPayment> {
  return call<NowPayment>(config, `/payment/${encodeURIComponent(paymentId)}`);
}

/**
 * The smallest payment a coin can carry, in the fiat currency asked for.
 * The docs: "Payments below the minimum won't process" and usually cannot be
 * refunded, so an order below this is refused before any address is shown.
 */
export async function minimumInFiat(
  config: NowConfig,
  input: { payCurrency: string; payoutCurrency: string; fiat: string }
): Promise<number> {
  const query = new URLSearchParams({
    currency_from: input.payCurrency,
    currency_to: input.payoutCurrency,
    fiat_equivalent: input.fiat,
  });
  const data = await call<{ fiat_equivalent?: unknown }>(config, `/min-amount?${query.toString()}`);
  const value = Number(data.fiat_equivalent);
  if (!Number.isFinite(value) || value <= 0) {
    throw new NowError(502, "minimum amount not returned");
  }
  return value;
}

export function toNumber(value: unknown): number | null {
  const parsed =
    typeof value === "string" || typeof value === "number" ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

export function toTime(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}
