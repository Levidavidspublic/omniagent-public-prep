import type { WorkChatMessage } from "./work-chat";

export function chatTranscriptWrite({
  existing,
  conversationId,
  ownerId,
  messages,
  reply,
}: {
  existing: boolean;
  conversationId: string;
  ownerId: string;
  messages: WorkChatMessage[];
  reply: string;
}) {
  const assistant: WorkChatMessage = { role: "assistant", content: reply };
  const saved = [...messages, assistant].slice(-20);
  if (existing) {
    return { kind: "update", row: { messages: saved } } as const;
  }
  return {
    kind: "insert",
    row: {
      id: conversationId,
      owner_id: ownerId,
      title: messages[0]?.content.slice(0, 120).trim() || "New chat",
      messages: saved,
    },
  } as const;
}
