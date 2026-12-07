import assert from "node:assert/strict";
import { test } from "node:test";
import { windowDecision } from "./sendLimit.ts";

const WINDOW = 10 * 60 * 1000;
const LIMIT = 3;

test("an empty window allows", () => {
  assert.deepEqual(windowDecision([], WINDOW, LIMIT, WINDOW), { allow: true, kept: [] });
});

test("three unexpired sends block", () => {
  const hits = [1_000, 1_100, 1_200];
  assert.deepEqual(windowDecision(hits, 2_000, LIMIT, WINDOW), { allow: false, kept: hits });
});

test("a send at 10.1 minutes is denied while three earlier sends are still inside the window", () => {
  const hits = [0, 9 * 60 * 1000, 9.5 * 60 * 1000, 10 * 60 * 1000];
  const now = 10.1 * 60 * 1000;
  assert.deepEqual(windowDecision(hits, now, LIMIT, WINDOW), {
    allow: false,
    kept: [9 * 60 * 1000, 9.5 * 60 * 1000, 10 * 60 * 1000],
  });
});

test("expired sends drop out and the window allows again", () => {
  const now = 10.1 * 60 * 1000;
  assert.deepEqual(windowDecision([0, 1_000, 2_000], now, LIMIT, WINDOW), {
    allow: true,
    kept: [],
  });
});
