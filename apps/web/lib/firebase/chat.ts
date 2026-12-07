import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  type Unsubscribe,
  writeBatch,
} from "firebase/firestore";
import { chatWritePlan } from "@/lib/firebase/chatBatch";
import { clientDb } from "@/lib/firebase/client";
import { conversationTitle, userMessageBody } from "@/lib/firebase/paths";

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  body: string;
  status: "done";
  createdAt: number;
};

const PREVIEW_REPLY =
  "Saved in Firestore. No model was called. Lanes stay NanoGPT, DeepInfra, Hugging Face, Hyperbolic, and Runware.";

function db() {
  const store = clientDb();
  if (!store) {
    throw new Error("Firebase config missing");
  }
  return store;
}

export function subscribeConversations(
  uid: string,
  onList: (rows: Conversation[]) => void
): Unsubscribe {
  const q = query(collection(db(), "users", uid, "conversations"), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snap) => {
    onList(
      snap.docs.map((row) => {
        const data = row.data();
        return {
          id: row.id,
          title: String(data.title ?? ""),
          createdAt: Number(data.createdAt ?? 0),
          updatedAt: Number(data.updatedAt ?? 0),
        };
      })
    );
  });
}

export function subscribeMessages(
  uid: string,
  conversationId: string,
  onList: (rows: ChatMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(db(), "users", uid, "conversations", conversationId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snap) => {
    onList(
      snap.docs.map((row) => {
        const data = row.data();
        return {
          id: row.id,
          role: data.role === "assistant" ? "assistant" : "user",
          body: String(data.body ?? ""),
          status: "done",
          createdAt: Number(data.createdAt ?? 0),
        };
      })
    );
  });
}

export async function sendChat(
  uid: string,
  conversationId: string | null,
  raw: string
): Promise<string> {
  const body = userMessageBody(raw);
  if (!body) {
    throw new Error("Message must be 1 to 4000 characters");
  }
  const now = Date.now();
  const store = db();
  const convRef = conversationId
    ? doc(store, "users", uid, "conversations", conversationId)
    : doc(collection(store, "users", uid, "conversations"));
  const plan = chatWritePlan(Boolean(conversationId));
  const batch = writeBatch(store);
  if (plan[0] === "set-conversation") {
    batch.set(convRef, {
      title: conversationTitle(body),
      createdAt: now,
      updatedAt: now,
    });
  } else {
    batch.update(convRef, { updatedAt: now });
  }
  const messages = collection(convRef, "messages");
  batch.set(doc(messages), { role: "user", body, status: "done", createdAt: now });
  batch.set(doc(messages), {
    role: "assistant",
    body: PREVIEW_REPLY,
    status: "done",
    createdAt: now + 1,
  });
  await batch.commit();
  return convRef.id;
}
