import assert from "node:assert/strict";
import { test } from "node:test";
import { type DeleteState, deleteState, groupThreads, validateRename } from "./threadList.ts";

function thread(id: string, updatedAt: string, createdAt = updatedAt) {
  return { id, title: id, createdAt: Date.parse(createdAt), updatedAt: Date.parse(updatedAt) };
}

const timeZone = "Asia/Jerusalem";
const now = Date.parse("2026-11-19T22:15:00Z");
const idle: DeleteState = { status: "idle" };

test("sorts by last update without changing the input order", () => {
  const older = thread("older", "2026-11-19T22:01:00Z");
  const newer = thread("newer", "2026-11-19T22:10:00Z", "2026-11-18T18:00:00Z");
  const threads = Object.freeze([older, newer]);

  assert.deepEqual(groupThreads(threads, now, timeZone), [
    { group: "today", threads: [newer, older] },
  ]);
});

test("breaks update ties by ascending ID", () => {
  const updatedAt = "2026-11-19T22:10:00Z";
  const first = thread("A", updatedAt);
  const second = thread("a", updatedAt);
  const last = thread("z", updatedAt);

  assert.deepEqual(groupThreads([last, second, first], now, timeZone), [
    { group: "today", threads: [first, second, last] },
  ]);
});

test("groups updates at local midnight and includes seven days back in week", () => {
  const today = thread("today", "2026-11-19T22:00:00Z");
  const yesterdayEnd = thread("yesterday-end", "2026-11-19T21:59:59.999Z");
  const yesterdayStart = thread("yesterday-start", "2026-11-18T22:00:00Z");
  const weekEnd = thread("week-end", "2026-11-18T21:59:59.999Z");
  const weekStart = thread("week-start", "2026-11-12T22:00:00Z");
  const older = thread("older", "2026-11-12T21:59:59.999Z");

  assert.deepEqual(
    groupThreads([older, weekStart, yesterdayEnd, today, weekEnd, yesterdayStart], now, timeZone),
    [
      { group: "today", threads: [today] },
      { group: "yesterday", threads: [yesterdayEnd, yesterdayStart] },
      { group: "week", threads: [weekEnd, weekStart] },
      { group: "older", threads: [older] },
    ]
  );
  assert.deepEqual(groupThreads([today, yesterdayEnd], now, "UTC"), [
    { group: "today", threads: [today, yesterdayEnd] },
  ]);
});

test("finds yesterday across the daylight-saving change in Jerusalem", () => {
  const yesterday = thread("yesterday", "2025-03-27T22:00:00Z");
  const twoDaysAgo = thread("two-days-ago", "2025-03-27T21:59:59.999Z");
  const afterMidnight = Date.parse("2025-03-28T21:00:00Z");

  assert.deepEqual(groupThreads([twoDaysAgo, yesterday], afterMidnight, timeZone), [
    { group: "yesterday", threads: [yesterday] },
    { group: "week", threads: [twoDaysAgo] },
  ]);
});

test("omits empty groups and returns an empty list for no threads", () => {
  const older = thread("older", "2026-10-19T21:59:00Z");

  assert.deepEqual(groupThreads([older], now, timeZone), [{ group: "older", threads: [older] }]);
  assert.deepEqual(groupThreads([], now, timeZone), []);
});

test("keeps future-dated updates with today's threads", () => {
  const today = thread("today", "2026-11-19T22:00:00Z");
  const ahead = thread("future", "2026-11-20T22:00:00Z");

  assert.deepEqual(groupThreads([today, ahead], now, timeZone), [
    { group: "today", threads: [ahead, today] },
  ]);
});

test("trims and collapses whitespace in a rename", () => {
  assert.deepEqual(validateRename("  The  next\t\n thread  "), {
    ok: true,
    title: "The next thread",
  });
});

test("checks the 40-character cap after collapsing whitespace", () => {
  const prefix = "a".repeat(38);

  assert.deepEqual(validateRename(`   ${prefix}\t   b  `), { ok: true, title: `${prefix} b` });
  assert.deepEqual(validateRename(`${prefix} bc`), { ok: false, code: "too-long" });
});

test("rejects a whitespace-only rename", () => {
  assert.deepEqual(validateRename(" \t\n "), { ok: false, code: "empty" });
});

test("starts deletion only after confirmation and returns to idle on success", () => {
  const attemptId = Symbol();
  assert.deepEqual(deleteState(idle, { type: "confirm", attemptId }), idle);

  const confirming = deleteState(idle, { type: "request", id: "a" });
  assert.deepEqual(confirming, { status: "confirming", id: "a" });

  const deleting = deleteState(confirming, { type: "confirm", attemptId });
  assert.deepEqual(deleting, { status: "deleting", id: "a", attemptId });
  assert.deepEqual(deleteState(deleting, { type: "success", id: "a", attemptId }), idle);
});

test("retains the thread and attempt IDs on failure and clears the error on cancel", () => {
  const attemptId = Symbol();
  const deleting: DeleteState = { status: "deleting", id: "a", attemptId };
  const failed = deleteState(deleting, { type: "failure", id: "a", attemptId });

  assert.deepEqual(failed, { status: "error", id: "a", attemptId });
  assert.deepEqual(deleteState(failed, { type: "cancel" }), idle);
});

test("returns to idle on cancel from confirming or deleting", () => {
  const attemptId = Symbol();
  const confirming: DeleteState = { status: "confirming", id: "a" };
  const deleting = deleteState(confirming, { type: "confirm", attemptId });

  assert.deepEqual(deleteState(confirming, { type: "cancel" }), idle);
  assert.deepEqual(deleteState(deleting, { type: "cancel" }), idle);
  assert.deepEqual(deleteState(idle, { type: "success", id: "a", attemptId }), idle);
});

test("ignores delete results and requests for another thread while deleting", () => {
  const attemptId = Symbol();
  const deleting: DeleteState = { status: "deleting", id: "a", attemptId };

  assert.deepEqual(deleteState(deleting, { type: "success", id: "b", attemptId }), deleting);
  assert.deepEqual(deleteState(deleting, { type: "failure", id: "b", attemptId }), deleting);
  assert.deepEqual(deleteState(deleting, { type: "request", id: "b" }), deleting);
});

test("ignores stale results after canceling and confirming deletion of the same thread again", () => {
  const request = { type: "request", id: "a" } as const;
  const firstAttemptId = Symbol();
  const secondAttemptId = Symbol();
  const firstDeletion = deleteState(deleteState(idle, request), {
    type: "confirm",
    attemptId: firstAttemptId,
  });
  const canceled = deleteState(firstDeletion, { type: "cancel" });
  const secondDeletion = deleteState(deleteState(canceled, request), {
    type: "confirm",
    attemptId: secondAttemptId,
  });

  assert.strictEqual(
    deleteState(secondDeletion, { type: "success", id: "a", attemptId: firstAttemptId }),
    secondDeletion
  );
  assert.strictEqual(
    deleteState(secondDeletion, { type: "failure", id: "a", attemptId: firstAttemptId }),
    secondDeletion
  );
  assert.deepEqual(
    deleteState(secondDeletion, { type: "success", id: "a", attemptId: secondAttemptId }),
    idle
  );
});
