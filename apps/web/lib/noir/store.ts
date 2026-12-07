// What the coming-soon set stores. All of it is written by server code only
// (the Firestore rules deny every client read and write outside users/{uid}).
//
//   waitlist/{sha256(email)}        one entry per address
//   payments/{orderId}              one order, its provider ids and its state
//   payments/{orderId}/events/{id}  each webhook delivery, kept once
//   rateLimits/{key}                short-lived counters for the public forms

import type { Lang } from "./lang.ts";

export type WaitlistStatus = "waiting" | "approved";

export type WaitlistEntry = {
  id: string;
  email: string;
  lang: Lang;
  status: WaitlistStatus;
  useCase: string | null;
  /** Hash of the cookie of the browser that created the entry. */
  visitorHash: string;
  /** Other browsers that joined with the same address. They only ever see "waiting". */
  watchers: string[];
  createdAt: number;
  updatedAt: number;
};

export type PaymentProvider = "nowpayments" | "whop";

/** Our own states; each provider's wording is mapped onto these. */
export type PaymentStatus =
  | "created"
  | "waiting"
  | "confirming"
  | "paid"
  | "underpaid"
  | "failed"
  | "expired"
  | "refunded";

export type PaymentRecord = {
  id: string;
  provider: PaymentProvider;
  plan: string;
  status: PaymentStatus;
  /** The provider's own status word, kept for audit. */
  providerStatus: string | null;
  visitorHash: string | null;
  priceAmount: number | null;
  priceCurrency: string | null;
  payCurrency: string | null;
  payAmount: number | null;
  payAddress: string | null;
  payExtraId: string | null;
  invoiceId: string | null;
  paymentId: string | null;
  expiresAt: number | null;
  paidAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type WaitlistLookup = { entry: WaitlistEntry; owner: boolean };

const PAYMENT_RANK: Record<PaymentStatus, number> = {
  created: 0,
  waiting: 1,
  underpaid: 2,
  confirming: 3,
  expired: 4,
  failed: 4,
  paid: 5,
  refunded: 6,
};

/** A late or repeated notification never moves an order backwards (paid stays paid). */
export function nextStatus(current: PaymentStatus, incoming: PaymentStatus): PaymentStatus {
  return PAYMENT_RANK[incoming] >= PAYMENT_RANK[current] ? incoming : current;
}

/** What a provider just told us about an order. */
export type PaymentAdvance = {
  status: PaymentStatus;
  providerStatus: string | null;
  /** The provider's own payment id, when the notification carries one. */
  paymentId?: string | null;
  now: number;
};

/**
 * The change `incoming` makes to `current`, or null when it makes none. Pure, and
 * always computed from the record as it is stored right now (inside the store's
 * transaction), so two notifications that overlap cannot undo each other.
 */
export function advancePatch(
  current: PaymentRecord,
  incoming: PaymentAdvance
): Partial<PaymentRecord> | null {
  if (PAYMENT_RANK[incoming.status] < PAYMENT_RANK[current.status]) {
    return null;
  }
  const providerStatus = incoming.providerStatus ?? current.providerStatus;
  const paymentId = incoming.paymentId ?? current.paymentId;
  if (
    incoming.status === current.status &&
    providerStatus === current.providerStatus &&
    paymentId === current.paymentId
  ) {
    return null;
  }
  return {
    status: incoming.status,
    providerStatus,
    paymentId,
    updatedAt: incoming.now,
    paidAt: incoming.status === "paid" && current.paidAt === null ? incoming.now : current.paidAt,
  };
}

export type AdvanceResult = { record: PaymentRecord; changed: boolean };

export interface NoirStore {
  joinWaitlist(input: {
    id: string;
    email: string;
    lang: Lang;
    visitorHash: string;
    now: number;
  }): Promise<{ created: boolean }>;
  waitlistByVisitor(visitorHash: string): Promise<WaitlistLookup | null>;
  saveUseCase(visitorHash: string, useCase: string, now: number): Promise<boolean>;
  /** Fixed-window counter. Resolves false when the key is over its limit. */
  allow(key: string, limit: number, windowMs: number, now: number): Promise<boolean>;
  createPayment(record: PaymentRecord): Promise<void>;
  getPayment(id: string): Promise<PaymentRecord | null>;
  /** For fields other than the status (for example "last checked"). Never used to change the status. */
  updatePayment(id: string, patch: Partial<PaymentRecord>): Promise<void>;
  /**
   * The only way an order's status changes: read the stored record and apply
   * `advancePatch` to it in one transaction. Safe to call again with the same
   * notification. Resolves null when the order does not exist.
   */
  advancePayment(id: string, incoming: PaymentAdvance): Promise<AdvanceResult | null>;
  paymentsByVisitor(visitorHash: string): Promise<PaymentRecord[]>;
  /** Keeps one webhook delivery for audit. Resolves false when that delivery was already stored. */
  recordEvent(paymentId: string, eventId: string, event: Record<string, unknown>): Promise<boolean>;
}

export const MAX_WATCHERS = 10;

/** The newest order of a visitor, or null. */
export function latestPayment(records: PaymentRecord[]): PaymentRecord | null {
  let latest: PaymentRecord | null = null;
  for (const record of records) {
    if (!latest || record.createdAt > latest.createdAt) {
      latest = record;
    }
  }
  return latest;
}
