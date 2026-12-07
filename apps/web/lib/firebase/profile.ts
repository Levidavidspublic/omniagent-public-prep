import type { User } from "firebase/auth";
import { doc, onSnapshot, runTransaction } from "firebase/firestore";
import { clientDb } from "@/lib/firebase/client";

export type UserProfile = {
  email: string;
  emailVerified: boolean;
  fullName: string;
  role: "user";
  userType: "free";
  isActive: true;
  createdAt: number;
  updatedAt: number;
};

function profileRef(uid: string) {
  const db = clientDb();
  if (!db) {
    throw new Error("Firebase config missing");
  }
  return doc(db, "users", uid);
}

export async function ensureProfile(user: User): Promise<void> {
  const db = clientDb();
  if (!db) {
    throw new Error("Firebase config missing");
  }
  const ref = doc(db, "users", user.uid);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const now = Date.now();
    if (!snap.exists()) {
      const created: UserProfile = {
        email: user.email ?? "",
        emailVerified: user.emailVerified,
        fullName: user.displayName || "User",
        role: "user",
        userType: "free",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      tx.set(ref, created);
      return;
    }
    tx.update(ref, {
      emailVerified: user.emailVerified,
      updatedAt: now,
    });
  });
}

export function subscribeProfile(
  uid: string,
  onProfile: (profile: UserProfile | null) => void,
  onError?: (error: Error) => void
): () => void {
  return onSnapshot(
    profileRef(uid),
    (snap) => {
      onProfile(snap.exists() ? (snap.data() as UserProfile) : null);
    },
    (error) => {
      onError?.(error);
    }
  );
}
