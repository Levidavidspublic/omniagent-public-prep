"use client";

import type { User } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { clientAuth } from "@/lib/firebase/client";
import { subscribeProfile, type UserProfile } from "@/lib/firebase/profile";
import { shellAccountView } from "@/lib/shell/account";

export function useFirebaseAccount(): {
  ready: boolean;
  profileReady: boolean;
  user: User | null;
  profile: UserProfile | null;
} {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [stored, setStored] = useState<{
    uid: string | null;
    profile: UserProfile | null;
    ready: boolean;
  }>({ uid: null, profile: null, ready: false });

  useEffect(() => {
    const auth = clientAuth();
    if (!auth) {
      setUser(null);
      setStored({ uid: null, profile: null, ready: true });
      return;
    }
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setStored((prev) => {
        if (!next) {
          return { uid: null, profile: null, ready: true };
        }
        if (prev.uid === next.uid) {
          return prev;
        }
        return { uid: next.uid, profile: null, ready: false };
      });
    });
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    const uid = user.uid;
    return subscribeProfile(
      uid,
      (next) => {
        setStored({ uid, profile: next, ready: true });
      },
      () => {
        setStored({ uid, profile: null, ready: true });
      }
    );
  }, [user]);

  const view = shellAccountView(user ? user.uid : null, stored);
  return {
    ready: user !== undefined,
    profileReady: view.profileReady,
    user: user ?? null,
    profile: view.profile,
  };
}
