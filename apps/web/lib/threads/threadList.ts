import type { Conversation } from "../firebase/chat.ts";
import { conversationTitle } from "../firebase/paths.ts";

const GROUP_ORDER = ["today", "yesterday", "week", "older"] as const;
const MS_PER_DAY = 86_400_000;

type ThreadGroup = (typeof GROUP_ORDER)[number];

function calendarDay(formatter: Intl.DateTimeFormat, timestamp: number): number {
  const { year, month, day } = Object.fromEntries(
    formatter.formatToParts(timestamp).map(({ type, value }) => [type, value])
  );
  // Put the local date on a UTC calendar so a DST change does not affect day counts.
  const date = new Date(0);
  return date.setUTCFullYear(Number(year), Number(month) - 1, Number(day)) / MS_PER_DAY;
}

function groupForAge(daysAgo: number): ThreadGroup {
  if (daysAgo <= 0) {
    return "today";
  }
  if (daysAgo === 1) {
    return "yesterday";
  }
  if (daysAgo <= 7) {
    return "week";
  }
  return "older";
}

function compareThreads(left: Conversation, right: Conversation): number {
  const byUpdatedAt = right.updatedAt - left.updatedAt;
  if (byUpdatedAt !== 0) {
    return byUpdatedAt;
  }
  if (left.id === right.id) {
    return 0;
  }
  return left.id < right.id ? -1 : 1;
}

export function groupThreads(
  threads: readonly Conversation[],
  nowMs: number,
  timeZone: string
): { group: ThreadGroup; threads: Conversation[] }[] {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    calendar: "gregory",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const today = calendarDay(formatter, nowMs);
  const groups: Record<ThreadGroup, Conversation[]> = {
    today: [],
    yesterday: [],
    week: [],
    older: [],
  };

  for (const thread of [...threads].sort(compareThreads)) {
    const group = groupForAge(today - calendarDay(formatter, thread.updatedAt));
    groups[group].push(thread);
  }

  return GROUP_ORDER.filter((group) => groups[group].length > 0).map((group) => ({
    group,
    threads: groups[group],
  }));
}

export function validateRename(
  raw: string
): { ok: true; title: string } | { ok: false; code: "empty" | "too-long" } {
  const title = raw.trim().replace(/\s+/g, " ");
  if (!title) {
    return { ok: false, code: "empty" };
  }
  if (conversationTitle(title) !== title) {
    return { ok: false, code: "too-long" };
  }
  return { ok: true, title };
}

export type DeleteState =
  | { status: "idle" }
  | { status: "confirming"; id: string }
  | { status: "deleting"; id: string; attemptId: symbol }
  | { status: "error"; id: string; attemptId: symbol };

export type DeleteAction =
  | { type: "request"; id: string }
  // The caller creates a fresh symbol at confirmation and reuses it for the result.
  | { type: "confirm"; attemptId: symbol }
  | { type: "success"; id: string; attemptId: symbol }
  | { type: "failure"; id: string; attemptId: symbol }
  | { type: "cancel" };

export function deleteState(state: DeleteState, action: DeleteAction): DeleteState {
  switch (action.type) {
    case "request":
      return state.status === "idle" ? { status: "confirming", id: action.id } : state;
    case "confirm":
      return state.status === "confirming"
        ? { status: "deleting", id: state.id, attemptId: action.attemptId }
        : state;
    case "success":
    case "failure":
      if (
        state.status !== "deleting" ||
        state.id !== action.id ||
        state.attemptId !== action.attemptId
      ) {
        return state;
      }
      return action.type === "success" ? { status: "idle" } : { ...state, status: "error" };
    case "cancel":
      return { status: "idle" };
  }
}
