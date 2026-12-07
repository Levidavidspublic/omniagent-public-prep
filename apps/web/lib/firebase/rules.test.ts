import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { addDoc, collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

function rulesText(): string {
  const candidates = ["firestore.rules", "../../firestore.rules"];
  for (const path of candidates) {
    try {
      return readFileSync(resolve(process.cwd(), path), "utf8");
    } catch {
      // try the next location
    }
  }
  throw new Error("firestore.rules not found");
}

const profile = {
  email: "alice@example.com",
  emailVerified: true,
  fullName: "Alice",
  role: "user",
  userType: "free",
  isActive: true,
  createdAt: 1,
  updatedAt: 1,
};

let env: RulesTestEnvironment;

before(async () => {
  const emulator = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080";
  const [host, portText] = emulator.split(":");
  env = await initializeTestEnvironment({
    projectId: "demo-omniagent-preview",
    firestore: {
      rules: rulesText(),
      host,
      port: Number(portText),
    },
  });
});

after(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
});

test("signed-out read is denied", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, "users", "alice")));
});

test("another user cannot read the profile", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users", "alice"), profile);
  });
  const bob = env.authenticatedContext("bob", {
    email: "bob@example.com",
    email_verified: true,
  });
  await assertFails(getDoc(doc(bob.firestore(), "users", "alice")));
});

test("owner can create a free user profile and cannot self-grant paid or admin", async () => {
  const alice = env.authenticatedContext("alice", {
    email: "alice@example.com",
    email_verified: true,
  });
  const ref = doc(alice.firestore(), "users", "alice");
  await assertSucceeds(setDoc(ref, profile));
  await assertSucceeds(getDoc(ref));
  await assertSucceeds(updateDoc(ref, { fullName: "Ada", updatedAt: 2 }));
  await assertFails(setDoc(ref, { ...profile, role: "admin" }));
  await assertFails(updateDoc(ref, { userType: "paid", updatedAt: 2 }));
});

test("top-level collections are denied", async () => {
  const alice = env.authenticatedContext("alice", {
    email: "alice@example.com",
    email_verified: true,
  });
  await assertFails(setDoc(doc(alice.firestore(), "chats", "x"), { title: "nope" }));
});

test("owner can store a conversation and a message, and cannot edit the message", async () => {
  const alice = env.authenticatedContext("alice", {
    email: "alice@example.com",
    email_verified: true,
  });
  const db = alice.firestore();
  const created = await assertSucceeds(
    addDoc(collection(db, "users", "alice", "conversations"), {
      title: "Hello",
      createdAt: 1,
      updatedAt: 1,
    })
  );
  await assertSucceeds(updateDoc(created, { updatedAt: 3 }));
  const message = await assertSucceeds(
    addDoc(collection(db, "users", "alice", "conversations", created.id, "messages"), {
      role: "user",
      body: "Hello",
      status: "done",
      createdAt: 2,
    })
  );
  await assertFails(updateDoc(message, { body: "changed" }));
});

test("a message over 4000 characters is denied", async () => {
  const alice = env.authenticatedContext("alice", {
    email: "alice@example.com",
    email_verified: true,
  });
  await assertFails(
    addDoc(collection(alice.firestore(), "users", "alice", "conversations", "c1", "messages"), {
      role: "user",
      body: "x".repeat(4001),
      status: "done",
      createdAt: 1,
    })
  );
});
