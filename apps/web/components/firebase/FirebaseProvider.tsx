"use client";

import type { User } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { clientAuth } from "@/lib/firebase/client";
import { type DataBackend, parseDataBackend } from "@/lib/firebase/paths";
import { ensureProfile, subscribeProfile, type UserProfile } from "@/lib/firebase/profile";

type FirebaseContextValue = {
  ready: boolean;
  configMissing: boolean;
  user: User | null;
  profile: UserProfile | null;
  backend: DataBackend;
};

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function useFirebase(): FirebaseContextValue {
  const value = useContext(FirebaseContext);
  if (!value) {
    throw new Error("useFirebase outside FirebaseProvider");
  }
  return value;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [configMissing, setConfigMissing] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const backend = parseDataBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);

  useEffect(() => {
    const auth = clientAuth();
    if (!auth) {
      setConfigMissing(true);
      setReady(true);
      return;
    }
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setReady(true);
      if (!next) {
        setProfile(null);
        return;
      }
      void ensureProfile(next).catch(() => {
        setProfile(null);
      });
    });
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    return subscribeProfile(user.uid, setProfile);
  }, [user]);

  const value = useMemo(
    () => ({ ready, configMissing, user, profile, backend }),
    [ready, configMissing, user, profile, backend]
  );

  return (
    <FirebaseContext.Provider value={value}>
      <div className="min-h-screen bg-neutral-950 text-white">
        <header className="flex flex-wrap items-center gap-4 border-b border-neutral-800 px-6 py-4">
          <Link href="/firebase" className="font-semibold">
            Firebase preview
          </Link>
          <Link href="/firebase/chat" className="text-neutral-300">
            Companion chat
          </Link>
          <Link href="/firebase/infra" className="text-neutral-300">
            Infra
          </Link>
          <Link href="/" className="text-neutral-500">
            Convex home
          </Link>
          <span className="text-sm text-neutral-500">
            flag {backend === "firebase" ? "firebase" : "insforge (default)"}
          </span>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
      </div>
    </FirebaseContext.Provider>
  );
}
