import assert from "node:assert/strict";
import { test } from "node:test";
import { dataProjectMatches, expectedDataProject } from "./dataProject.ts";
import {
  cleanNote,
  newOrderId,
  newToken,
  normaliseEmail,
  orderIdLooksValid,
  tokenLooksValid,
  visitorHash,
  waitlistId,
} from "./ids.ts";
import { checkoutStateFor, plansStateFor, trialDaysLeft, waitingStateFor } from "./states.ts";
import {
  advancePatch,
  latestPayment,
  MAX_WATCHERS,
  nextStatus,
  type PaymentRecord,
} from "./store.ts";
import { emptyShelf, memoryStore } from "./storeMemory.ts";

const DAY = 24 * 60 * 60 * 1000;

function payment(patch: Partial<PaymentRecord>): PaymentRecord {
  return {
    id: "oa_000000000000000000000000",
    provider: "nowpayments",
    plan: "trial",
    status: "waiting",
    providerStatus: "waiting",
    visitorHash: "v1",
    priceAmount: 1,
    priceCurrency: "usd",
    payCurrency: "ltc",
    payAmount: 0.015,
    payAddress: "address",
    payExtraId: null,
    invoiceId: "1",
    paymentId: "2",
    expiresAt: null,
    paidAt: null,
    createdAt: 1000,
    updatedAt: 1000,
    ...patch,
  };
}

test("each deployment is pinned to its own data project", () => {
  assert.equal(expectedDataProject("production"), "omniagent-production");
  assert.equal(expectedDataProject("preview"), "omniagent-preview-20261106");
  assert.equal(expectedDataProject(undefined), "omniagent-preview-20261106");
  assert.equal(dataProjectMatches("preview", "omniagent-production"), false);
  assert.equal(dataProjectMatches("production", "omniagent-preview-20261106"), false);
  assert.equal(dataProjectMatches("production", "omniagent-production"), true);
});

test("e-mail addresses are trimmed, lower-cased and checked", () => {
  assert.equal(normaliseEmail("  Amit@Example.COM "), "amit@example.com");
  for (const bad of ["", "a@b", "no at.example.com", "two@@example.com x", 7, null, undefined]) {
    assert.equal(normaliseEmail(bad), null);
  }
  assert.equal(normaliseEmail(`${"a".repeat(320)}@example.com`), null);
  assert.equal(waitlistId("amit@example.com"), waitlistId("amit@example.com"));
  assert.notEqual(waitlistId("amit@example.com"), waitlistId("amit2@example.com"));
  assert.match(waitlistId("amit@example.com"), /^[a-f0-9]{64}$/);
});

test("tokens and order ids have one shape and nothing else passes", () => {
  const token = newToken();
  assert.equal(tokenLooksValid(token), true);
  assert.equal(tokenLooksValid("short"), false);
  assert.equal(tokenLooksValid(`${token}x`), false);
  assert.equal(tokenLooksValid(undefined), false);
  assert.notEqual(visitorHash(token), token);
  const order = newOrderId();
  assert.equal(orderIdLooksValid(order), true);
  assert.equal(orderIdLooksValid("oa_../../payments"), false);
  assert.equal(orderIdLooksValid(42), false);
  assert.equal(cleanNote("  research \n  and   writing ", 280), "research and writing");
  assert.equal(cleanNote("x".repeat(500), 280)?.length, 280);
  assert.equal(cleanNote(null, 280), null);
});

test("joining twice keeps one entry and never moves it to the second browser", async () => {
  const store = memoryStore(emptyShelf());
  const id = waitlistId("amit@example.com");
  const base = { id, email: "amit@example.com", lang: "en" as const };
  assert.deepEqual(await store.joinWaitlist({ ...base, visitorHash: "first", now: 1 }), {
    created: true,
  });
  assert.deepEqual(await store.joinWaitlist({ ...base, visitorHash: "second", now: 2 }), {
    created: false,
  });
  assert.deepEqual(await store.joinWaitlist({ ...base, visitorHash: "first", now: 3 }), {
    created: false,
  });
  const owner = await store.waitlistByVisitor("first");
  const watcher = await store.waitlistByVisitor("second");
  assert.equal(owner?.owner, true);
  assert.equal(watcher?.owner, false);
  assert.deepEqual(watcher?.entry.watchers, ["second"]);
  assert.equal(await store.waitlistByVisitor("stranger"), null);
  assert.equal(await store.saveUseCase("first", "research", 4), true);
  assert.equal(await store.saveUseCase("second", "takeover", 5), false);
  assert.equal((await store.waitlistByVisitor("first"))?.entry.useCase, "research");
  for (let extra = 0; extra < MAX_WATCHERS + 5; extra += 1) {
    await store.joinWaitlist({ ...base, visitorHash: `w${extra}`, now: 10 + extra });
  }
  assert.equal((await store.waitlistByVisitor("first"))?.entry.watchers.length, MAX_WATCHERS);
});

test("the rate limit counts inside a window and resets after it", async () => {
  const store = memoryStore(emptyShelf());
  assert.equal(await store.allow("k", 2, 1000, 0), true);
  assert.equal(await store.allow("k", 2, 1000, 10), true);
  assert.equal(await store.allow("k", 2, 1000, 20), false);
  assert.equal(await store.allow("other", 2, 1000, 20), true);
  assert.equal(await store.allow("k", 2, 1000, 1000), true);
});

test("a webhook delivery is stored once", async () => {
  const store = memoryStore(emptyShelf());
  assert.equal(await store.recordEvent("order", "evt-1", {}), true);
  assert.equal(await store.recordEvent("order", "evt-1", {}), false);
  assert.equal(await store.recordEvent("order", "evt-2", {}), true);
});

test("the waiting screen: a watcher never learns the address was approved", () => {
  const entry = {
    id: "x",
    email: "a@b.co",
    lang: "en" as const,
    status: "approved" as const,
    useCase: null,
    visitorHash: "first",
    watchers: ["second"],
    createdAt: 1,
    updatedAt: 1,
  };
  assert.equal(waitingStateFor({ entry, owner: true }, null), "approved");
  assert.equal(waitingStateFor({ entry, owner: false }, null), "waiting");
  assert.equal(
    waitingStateFor({ entry: { ...entry, status: "waiting" }, owner: true }, null),
    "waiting"
  );
  assert.equal(waitingStateFor(null, null), null);
});

test("the waiting screen follows a trial order", () => {
  assert.equal(waitingStateFor(null, payment({ status: "paid", paidAt: 5 })), "paid-trial");
  assert.equal(waitingStateFor(null, payment({ status: "confirming" })), "payment-pending");
  assert.equal(waitingStateFor(null, payment({ status: "underpaid" })), "payment-pending");
  assert.equal(waitingStateFor(null, payment({ status: "failed" })), null);
  assert.equal(waitingStateFor(null, payment({ status: "paid", plan: "tier-1" })), null);
});

test("the checkout screen maps every order status onto a drawn state", () => {
  assert.equal(checkoutStateFor(null, 0), "summary");
  assert.equal(checkoutStateFor(payment({ status: "created" }), 0), "summary");
  assert.equal(
    checkoutStateFor(payment({ status: "waiting", expiresAt: 100 }), 50),
    "awaiting-payment"
  );
  assert.equal(checkoutStateFor(payment({ status: "waiting", expiresAt: 100 }), 100), "expired");
  assert.equal(checkoutStateFor(payment({ status: "confirming" }), 0), "confirming");
  assert.equal(checkoutStateFor(payment({ status: "paid" }), 0), "success");
  assert.equal(checkoutStateFor(payment({ status: "underpaid" }), 0), "underpaid");
  for (const status of ["expired", "failed", "refunded"] as const) {
    assert.equal(checkoutStateFor(payment({ status }), 0), "expired");
  }
});

test("the plans screen shows a current plan only for a real order", () => {
  assert.equal(plansStateFor(null, 0), "none");
  assert.equal(plansStateFor(payment({ status: "created" }), 0), "none");
  assert.equal(plansStateFor(payment({ status: "confirming" }), 0), "payment-pending");
  assert.equal(plansStateFor(payment({ status: "expired" }), 0), "failed");
  assert.equal(plansStateFor(payment({ status: "paid", paidAt: 0 }), DAY), "trial-active");
  assert.equal(plansStateFor(payment({ status: "paid", paidAt: 0 }), 11 * DAY), "none");
  assert.equal(trialDaysLeft(0, 0), 10);
  assert.equal(trialDaysLeft(0, 9.5 * DAY), 1);
  assert.equal(trialDaysLeft(0, 10 * DAY), 0);
  assert.equal(trialDaysLeft(0, 30 * DAY), 0);
});

test("the newest order wins", () => {
  const old = payment({ id: "oa_a", createdAt: 1 });
  const recent = payment({ id: "oa_b", createdAt: 9 });
  assert.equal(latestPayment([old, recent])?.id, "oa_b");
  assert.equal(latestPayment([]), null);
});

test("an order's status only moves forward", () => {
  assert.equal(nextStatus("waiting", "confirming"), "confirming");
  assert.equal(nextStatus("paid", "confirming"), "paid");
  assert.equal(nextStatus("paid", "expired"), "paid");
  assert.equal(nextStatus("paid", "refunded"), "refunded");
  assert.equal(nextStatus("expired", "paid"), "paid");
  const paid = payment({ status: "paid", paidAt: 50, providerStatus: "finished" });
  assert.equal(
    advancePatch(paid, { status: "confirming", providerStatus: "confirming", now: 99 }),
    null
  );
  assert.equal(advancePatch(paid, { status: "waiting", providerStatus: "waiting", now: 99 }), null);
  assert.equal(advancePatch(paid, { status: "paid", providerStatus: "finished", now: 99 }), null);
  const first = advancePatch(payment({ status: "waiting" }), {
    status: "paid",
    providerStatus: "finished",
    now: 77,
  });
  assert.equal(first?.status, "paid");
  assert.equal(first?.paidAt, 77);
  const refund = advancePatch(paid, {
    status: "refunded",
    providerStatus: "refund.created",
    now: 99,
  });
  assert.equal(refund?.status, "refunded");
  assert.equal(refund?.paidAt, 50);
});

test("two notifications that overlap end in the same state, whichever lands first", async () => {
  const finished = { status: "paid" as const, providerStatus: "finished", now: 10 };
  const confirming = { status: "confirming" as const, providerStatus: "confirming", now: 11 };
  for (const order of [
    [finished, confirming],
    [confirming, finished],
  ]) {
    const store = memoryStore(emptyShelf());
    await store.createPayment(payment({ id: "oa_race" }));
    // Both callers saw "waiting" before either wrote; each write is judged against the stored record.
    await Promise.all(order.map((incoming) => store.advancePayment("oa_race", incoming)));
    const stored = await store.getPayment("oa_race");
    assert.equal(stored?.status, "paid");
    assert.equal(stored?.providerStatus, "finished");
    assert.equal(stored?.paidAt, 10);
  }
});

test("a notification that is delivered again finishes the job and changes nothing twice", async () => {
  const store = memoryStore(emptyShelf());
  await store.createPayment(payment({ id: "oa_retry" }));
  const incoming = {
    status: "paid" as const,
    providerStatus: "finished",
    paymentId: "pay_1",
    now: 20,
  };
  // First delivery: the audit record is written, then the handler dies before the order is touched.
  assert.equal(await store.recordEvent("oa_retry", "evt", {}), true);
  assert.equal((await store.getPayment("oa_retry"))?.status, "waiting");
  // The retry: the audit record already exists, and the order is still moved.
  assert.equal(await store.recordEvent("oa_retry", "evt", {}), false);
  assert.deepEqual((await store.advancePayment("oa_retry", incoming))?.changed, true);
  assert.equal((await store.getPayment("oa_retry"))?.status, "paid");
  assert.equal((await store.getPayment("oa_retry"))?.paymentId, "pay_1");
  // A third delivery is a no-op and keeps the first paid time.
  const again = await store.advancePayment("oa_retry", { ...incoming, now: 99 });
  assert.equal(again?.changed, false);
  assert.equal(again?.record.paidAt, 20);
  assert.equal(await store.advancePayment("oa_missing", incoming), null);
});
