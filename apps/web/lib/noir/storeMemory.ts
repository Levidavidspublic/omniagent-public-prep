// In-memory store for local runs and tests only. It is never used on Vercel:
// see storeSelect.ts.

import {
  advancePatch,
  MAX_WATCHERS,
  type NoirStore,
  type PaymentRecord,
  type WaitlistEntry,
  type WaitlistLookup,
} from "./store.ts";

type Counter = { count: number; start: number };

type Shelf = {
  waitlist: Map<string, WaitlistEntry>;
  payments: Map<string, PaymentRecord>;
  events: Set<string>;
  counters: Map<string, Counter>;
};

export function emptyShelf(): Shelf {
  return { waitlist: new Map(), payments: new Map(), events: new Set(), counters: new Map() };
}

export function memoryStore(shelf: Shelf): NoirStore {
  return {
    async joinWaitlist(input) {
      const existing = shelf.waitlist.get(input.id);
      if (existing) {
        const known =
          existing.visitorHash === input.visitorHash ||
          existing.watchers.includes(input.visitorHash);
        if (!known && existing.watchers.length < MAX_WATCHERS) {
          existing.watchers.push(input.visitorHash);
        }
        return { created: false };
      }
      shelf.waitlist.set(input.id, {
        id: input.id,
        email: input.email,
        lang: input.lang,
        status: "waiting",
        useCase: null,
        visitorHash: input.visitorHash,
        watchers: [],
        createdAt: input.now,
        updatedAt: input.now,
      });
      return { created: true };
    },
    async waitlistByVisitor(hash): Promise<WaitlistLookup | null> {
      for (const entry of shelf.waitlist.values()) {
        if (entry.visitorHash === hash) {
          return { entry, owner: true };
        }
      }
      for (const entry of shelf.waitlist.values()) {
        if (entry.watchers.includes(hash)) {
          return { entry, owner: false };
        }
      }
      return null;
    },
    async saveUseCase(hash, useCase, now) {
      for (const entry of shelf.waitlist.values()) {
        if (entry.visitorHash === hash) {
          entry.useCase = useCase;
          entry.updatedAt = now;
          return true;
        }
      }
      return false;
    },
    async allow(key, limit, windowMs, now) {
      const counter = shelf.counters.get(key);
      if (!counter || now - counter.start >= windowMs) {
        shelf.counters.set(key, { count: 1, start: now });
        return true;
      }
      if (counter.count >= limit) {
        return false;
      }
      counter.count += 1;
      return true;
    },
    async createPayment(record) {
      shelf.payments.set(record.id, { ...record });
    },
    async getPayment(id) {
      const record = shelf.payments.get(id);
      return record ? { ...record } : null;
    },
    async updatePayment(id, patch) {
      const record = shelf.payments.get(id);
      if (record) {
        shelf.payments.set(id, { ...record, ...patch });
      }
    },
    async advancePayment(id, incoming) {
      const record = shelf.payments.get(id);
      if (!record) {
        return null;
      }
      const patch = advancePatch(record, incoming);
      if (!patch) {
        return { record: { ...record }, changed: false };
      }
      const next = { ...record, ...patch };
      shelf.payments.set(id, next);
      return { record: { ...next }, changed: true };
    },
    async paymentsByVisitor(hash) {
      return Array.from(shelf.payments.values())
        .filter((record) => record.visitorHash === hash)
        .map((record) => ({ ...record }));
    },
    async recordEvent(paymentId, eventId) {
      const key = `${paymentId}/${eventId}`;
      if (shelf.events.has(key)) {
        return false;
      }
      shelf.events.add(key);
      return true;
    },
  };
}
