"use client";

import Link from "next/link";
import { useState } from "react";
import { useFirebase } from "@/components/firebase/FirebaseProvider";
import { clientAuth } from "@/lib/firebase/client";
import { fetchFailed, readJsonOrError } from "@/lib/firebase/infraFetch";

type HealthBody = {
  ok?: boolean;
  projectId?: string;
  listed?: number;
  sender?: string;
  error?: string;
};

type WhoBody = {
  ok?: boolean;
  projectId?: string;
  profile?: boolean;
  error?: string;
};

export default function InfraPage() {
  const { ready, user } = useFirebase();
  const [health, setHealth] = useState<HealthBody | null>(null);
  const [who, setWho] = useState<WhoBody | null>(null);

  if (!ready) {
    return <p>Loading.</p>;
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Infra</h1>
      <p className="text-neutral-300">
        Server route on this preview. It uses keyless workload identity to read Firebase. Provider
        lanes are unchanged and are not called.
      </p>
      <button
        type="button"
        className="rounded bg-orange-600 px-4 py-2"
        onClick={() => {
          void fetch("/api/firebase/health")
            .then((res) => readJsonOrError<HealthBody>(res))
            .then(setHealth)
            .catch(() => setHealth(fetchFailed<HealthBody>()));
        }}
      >
        Check server
      </button>
      {health ? (
        <p>
          Server ok: {health.ok ? "yes" : "no"}. Project: {health.projectId ?? "—"}. Mail sender:{" "}
          {health.sender ?? "—"}. {health.error ?? ""}
        </p>
      ) : null}
      {user ? (
        <button
          type="button"
          className="rounded bg-neutral-800 px-4 py-2"
          onClick={() => {
            const auth = clientAuth();
            if (!auth?.currentUser) {
              return;
            }
            void auth.currentUser
              .getIdToken()
              .then(async (token) => {
                const res = await fetch("/api/firebase/whoami", {
                  headers: { Authorization: `Bearer ${token}` },
                });
                setWho(await readJsonOrError<WhoBody>(res));
              })
              .catch(() => setWho(fetchFailed<WhoBody>()));
          }}
        >
          Read my profile from the server
        </button>
      ) : (
        <p>
          Sign in on <Link href="/firebase">the Firebase page</Link> to read the profile.
        </p>
      )}
      {who ? (
        <p>
          Profile read: {who.profile ? "yes" : "no"}. Project: {who.projectId ?? "—"}.{" "}
          {who.error ?? ""}
        </p>
      ) : null}
    </section>
  );
}
