"use client";

import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { clientAuth } from "@/lib/firebase/client";
import { storedEmailRejected } from "@/lib/firebase/finishSignIn";
import { isEmailAddress } from "@/lib/firebase/paths";

const EMAIL_KEY = "omniagent.firebaseEmailForSignIn";

export default function FinishSignInPage() {
  const router = useRouter();
  const [needsEmail, setNeedsEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("Checking the sign-in link.");
  const started = useRef(false);

  const complete = useCallback(
    async (nextEmail: string) => {
      const auth = clientAuth();
      if (!auth) {
        setStatus("Firebase config missing.");
        return;
      }
      if (!isSignInWithEmailLink(auth, window.location.href)) {
        setStatus("This page is not a sign-in link.");
        return;
      }
      await signInWithEmailLink(auth, nextEmail, window.location.href);
      window.localStorage.removeItem(EMAIL_KEY);
      router.replace("/firebase");
    },
    [router]
  );

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    const stored = window.localStorage.getItem(EMAIL_KEY);
    if (!stored) {
      setNeedsEmail(true);
      setStatus("Open the link on the same browser, or type the same email.");
      return;
    }
    void complete(stored).catch(() => {
      const next = storedEmailRejected(stored);
      setEmail(next.email);
      setNeedsEmail(next.needsEmail);
      setStatus(next.status);
    });
  }, [complete]);

  if (!needsEmail) {
    return <p>{status}</p>;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isEmailAddress(email)) {
          setStatus("Enter a valid email.");
          return;
        }
        void complete(email.trim()).catch(() => {
          setStatus("The sign-in link was rejected.");
        });
      }}
    >
      <p>{status}</p>
      <label className="block text-sm" htmlFor="finish-email">
        Email
      </label>
      <input
        id="finish-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
      />
      <button type="submit" className="rounded bg-orange-600 px-4 py-2">
        Finish sign-in
      </button>
    </form>
  );
}
