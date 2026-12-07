import assert from "node:assert/strict";
import test from "node:test";
import { chatTranscriptWrite } from "./chat-transcript.ts";
import type { WorkChatMessage } from "./work-chat";

const identifiers = { conversationId: "conversation-id", ownerId: "owner-id" };

test("the first Work chat save creates a trimmed and bounded title", () => {
  const subject = `${"Question ".repeat(14)} ends here`;
  const message = { role: "user", content: subject } as const;
  const reply = { role: "assistant", content: "First answer" } as const;
  const write = chatTranscriptWrite({
    ...identifiers,
    existing: false,
    messages: [message],
    reply: reply.content,
  });

  assert.deepEqual(write, {
    kind: "insert",
    row: {
      id: identifiers.conversationId,
      owner_id: identifiers.ownerId,
      title: subject.slice(0, 120).trim(),
      messages: [message, reply],
    },
  });
  assert.ok(write.kind === "insert" && write.row.title.length <= 120);
});

test("turns 11 and 12 update messages without replacing the saved title", () => {
  const prior: WorkChatMessage[] = [];
  for (let turn = 1; turn <= 10; turn++) {
    prior.push(
      { role: "user", content: `Question ${turn}` },
      { role: "assistant", content: `Answer ${turn}` }
    );
  }

  let persisted = { title: "Original case title", messages: prior };
  for (let turn = 11; turn <= 12; turn++) {
    const message: WorkChatMessage = { role: "user", content: `Question ${turn}` };
    const messages = [...persisted.messages, message].slice(-20);
    assert.equal(messages[0]?.role, "assistant");

    const reply = `Answer ${turn}`;
    const write = chatTranscriptWrite({ ...identifiers, existing: true, messages, reply });

    assert.equal(write.kind, "update");
    assert.deepEqual(Object.keys(write.row), ["messages"]);
    persisted = { ...persisted, ...write.row };
    assert.equal(persisted.title, "Original case title");
    assert.equal(persisted.messages.length, 20);
    assert.deepEqual(persisted.messages.slice(-2), [message, { role: "assistant", content: reply }]);
  }
});
