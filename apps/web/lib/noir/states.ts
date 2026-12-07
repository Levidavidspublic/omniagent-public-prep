// Which drawn state a screen shows for the data we hold. Pure, so it is tested.

import type { PaymentRecord, WaitlistLookup } from "./store.ts";

export type WaitingStateName =
  | "waiting"
  | "seats-full"
  | "approved"
  | "paid-trial"
  | "payment-pending"
  | "payment-failed";

/**
 * /waiting. A paid trial or an order in flight wins; then the entry itself.
 * A browser that only re-joined with someone else's address ("watcher") never
 * learns whether that address was approved. Null means: not on the list.
 */
export function waitingStateFor(
  found: WaitlistLookup | null,
  payment: PaymentRecord | null
): WaitingStateName | null {
  if (payment && payment.plan === "trial") {
    if (payment.status === "paid") {
      return "paid-trial";
    }
    if (
      payment.status === "waiting" ||
      payment.status === "confirming" ||
      payment.status === "underpaid"
    ) {
      return "payment-pending";
    }
    if (payment.status === "failed" || payment.status === "expired") {
      return found ? "payment-failed" : null;
    }
  }
  if (!found) {
    return null;
  }
  if (found.owner && found.entry.status === "approved") {
    return "approved";
  }
  return "waiting";
}

export type CheckoutStateName =
  | "summary"
  | "awaiting-payment"
  | "confirming"
  | "success"
  | "expired"
  | "underpaid"
  | "processor-down";

/** /checkout: the state of one order. */
export function checkoutStateFor(payment: PaymentRecord | null, now: number): CheckoutStateName {
  if (!payment || payment.status === "created") {
    return "summary";
  }
  switch (payment.status) {
    case "waiting":
      return payment.expiresAt !== null && payment.expiresAt <= now
        ? "expired"
        : "awaiting-payment";
    case "confirming":
      return "confirming";
    case "paid":
      return "success";
    case "underpaid":
      return "underpaid";
    case "expired":
    case "failed":
    case "refunded":
      return "expired";
    default: {
      const unreachable: never = payment.status;
      return unreachable;
    }
  }
}

export type PlansStateName = "none" | "trial-active" | "payment-pending" | "failed";

export const TRIAL_DAYS = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days left of a paid trial, never below zero. */
export function trialDaysLeft(paidAt: number, now: number): number {
  const left = Math.ceil((paidAt + TRIAL_DAYS * DAY_MS - now) / DAY_MS);
  return Math.max(0, Math.min(TRIAL_DAYS, left));
}

/** /plans "Current plan" card: only what a real order supports, otherwise nothing. */
export function plansStateFor(payment: PaymentRecord | null, now: number): PlansStateName {
  if (!payment || payment.plan !== "trial") {
    return "none";
  }
  if (payment.status === "paid" && payment.paidAt !== null) {
    return trialDaysLeft(payment.paidAt, now) > 0 ? "trial-active" : "none";
  }
  if (
    payment.status === "waiting" ||
    payment.status === "confirming" ||
    payment.status === "underpaid"
  ) {
    return "payment-pending";
  }
  if (payment.status === "failed" || payment.status === "expired") {
    return "failed";
  }
  return "none";
}
