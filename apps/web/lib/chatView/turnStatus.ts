export type TurnStatus =
  | { state: "empty" | "thinking" | "streaming" | "done" | "blocked" | "error" }
  | { state: "not_connected"; providerLabel: string };

type TurnStatusFlags = {
  role: "status" | "alert" | undefined;
  ariaLive: "polite" | "assertive" | undefined;
  showThinking: boolean;
  inputEnabled: boolean;
};

type TurnStatusView = TurnStatusFlags & {
  labelKey: `chat.turnStatus.${TurnStatus["state"]}`;
  providerLabel?: string;
};

const statusFlags: Record<TurnStatus["state"], TurnStatusFlags> = {
  empty: {
    role: undefined,
    ariaLive: undefined,
    showThinking: false,
    inputEnabled: true,
  },
  thinking: {
    role: "status",
    ariaLive: "polite",
    showThinking: true,
    inputEnabled: false,
  },
  streaming: {
    role: "status",
    ariaLive: "polite",
    showThinking: false,
    inputEnabled: false,
  },
  done: {
    role: undefined,
    ariaLive: undefined,
    showThinking: false,
    inputEnabled: true,
  },
  not_connected: {
    role: "alert",
    ariaLive: "assertive",
    showThinking: false,
    inputEnabled: true,
  },
  blocked: {
    role: "alert",
    ariaLive: "assertive",
    showThinking: false,
    inputEnabled: true,
  },
  error: {
    role: "alert",
    ariaLive: "assertive",
    showThinking: false,
    inputEnabled: true,
  },
};

export function turnStatusView(status: TurnStatus): TurnStatusView {
  const view: TurnStatusView = {
    labelKey: `chat.turnStatus.${status.state}`,
    ...statusFlags[status.state],
  };
  if (status.state === "not_connected") {
    return { ...view, providerLabel: status.providerLabel };
  }
  return view;
}
