export function chatWritePlan(hasConversation: boolean): string[] {
  return hasConversation
    ? ["update-conversation", "set-user", "set-assistant"]
    : ["set-conversation", "set-user", "set-assistant"];
}
