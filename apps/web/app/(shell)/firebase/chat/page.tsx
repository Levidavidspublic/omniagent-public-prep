"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFirebase } from "@/components/firebase/FirebaseProvider";
import {
  type ChatMessage,
  type Conversation,
  sendChat,
  subscribeConversations,
  subscribeMessages,
} from "@/lib/firebase/chat";

export default function CompanionChatPage() {
  const { ready, user } = useFirebase();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }
    return subscribeConversations(user.uid, setConversations);
  }, [user]);

  useEffect(() => {
    if (!user || !activeId) {
      setMessages([]);
      return;
    }
    return subscribeMessages(user.uid, activeId, setMessages);
  }, [user, activeId]);

  if (!ready) {
    return <p>Loading.</p>;
  }
  if (!user) {
    return (
      <p>
        Sign in on <Link href="/firebase">the Firebase page</Link> first.
      </p>
    );
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Companion chat</h1>
      <p className="text-neutral-300">
        Messages are stored under your user. Reload keeps them. No model is called.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded bg-neutral-800 px-3 py-1"
          onClick={() => {
            setActiveId(null);
            setMessages([]);
          }}
        >
          New chat
        </button>
        {conversations.map((row) => (
          <button
            key={row.id}
            type="button"
            className="rounded bg-neutral-800 px-3 py-1"
            onClick={() => setActiveId(row.id)}
          >
            {row.title || "Chat"}
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        {messages.map((row) => (
          <li key={row.id} className="rounded border border-neutral-800 px-3 py-2">
            <span className="text-xs uppercase text-neutral-500">{row.role}</span>
            <p>{row.body}</p>
          </li>
        ))}
      </ul>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          void sendChat(user.uid, activeId, draft)
            .then((id) => {
              setActiveId(id);
              setDraft("");
            })
            .catch((err: unknown) => {
              setError(err instanceof Error ? err.message : "Send failed");
            });
        }}
      >
        <label className="block text-sm" htmlFor="chat-body">
          Message
        </label>
        <textarea
          id="chat-body"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-28 w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
        />
        <button type="submit" className="rounded bg-orange-600 px-4 py-2">
          Send
        </button>
      </form>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
    </section>
  );
}
