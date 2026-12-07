import assert from "node:assert/strict";
import { test } from "node:test";
import { turnStatusView } from "./turnStatus.ts";

test("empty enables input without a live region", () => {
  assert.deepEqual(turnStatusView({ state: "empty" }), {
    labelKey: "chat.turnStatus.empty",
    role: undefined,
    ariaLive: undefined,
    showThinking: false,
    inputEnabled: true,
  });
});

test("thinking announces politely and shows the thinking indicator", () => {
  assert.deepEqual(turnStatusView({ state: "thinking" }), {
    labelKey: "chat.turnStatus.thinking",
    role: "status",
    ariaLive: "polite",
    showThinking: true,
    inputEnabled: false,
  });
});

test("streaming announces politely with input disabled", () => {
  assert.deepEqual(turnStatusView({ state: "streaming" }), {
    labelKey: "chat.turnStatus.streaming",
    role: "status",
    ariaLive: "polite",
    showThinking: false,
    inputEnabled: false,
  });
});

test("done enables input without a live region", () => {
  assert.deepEqual(turnStatusView({ state: "done" }), {
    labelKey: "chat.turnStatus.done",
    role: undefined,
    ariaLive: undefined,
    showThinking: false,
    inputEnabled: true,
  });
});

test("not_connected alerts with the selected provider label", () => {
  assert.deepEqual(
    turnStatusView({ state: "not_connected", providerLabel: "Example Provider" }),
    {
      labelKey: "chat.turnStatus.not_connected",
      role: "alert",
      ariaLive: "assertive",
      showThinking: false,
      inputEnabled: true,
      providerLabel: "Example Provider",
    }
  );
});

test("blocked alerts and enables input", () => {
  assert.deepEqual(turnStatusView({ state: "blocked" }), {
    labelKey: "chat.turnStatus.blocked",
    role: "alert",
    ariaLive: "assertive",
    showThinking: false,
    inputEnabled: true,
  });
});

test("error alerts and enables input", () => {
  assert.deepEqual(turnStatusView({ state: "error" }), {
    labelKey: "chat.turnStatus.error",
    role: "alert",
    ariaLive: "assertive",
    showThinking: false,
    inputEnabled: true,
  });
});
