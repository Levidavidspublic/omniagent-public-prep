"use client";

import { sendSignInLinkToEmail, signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { useFirebase } from "@/components/firebase/FirebaseProvider";
import { clientAuth } from "@/lib/firebase/client";
import { isEmailAddress } from "@/lib/firebase/paths";
import { authorizedDomainNote } from "@/lib/firebase/signInApi";

const EMAIL_KEY = "omniagent.firebaseEmailForSignIn";

async function readBody(res: Response): Promise<{
  ok?: boolean;
  host?: string;
  error?: string;
  missing?: string[];
  sender?: string;
  continueUrl?: string;
} | null> {
  const text = await res.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as {
      ok?: boolean;
      host?: string;
      error?: string;
      missing?: string[];
      sender?: string;
      continueUrl?: string;
    };
  } catch {
    return null;
  }
}

function authCode(error: unknown): string {
  if (typeof error === "object" && error && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return "auth/failed";
}

export default function FirebaseHomePage() {
  const { ready, configMissing, user, profile } = useFirebase();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [hostNote, setHostNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/firebase/authorized-domain", { method: "POST" })
      .then(async (res) => {
        setHostNote(authorizedDomainNote(res.status, await readBody(res)));
      })
      .catch(() => {
        setHostNote(authorizedDomainNote(0, null));
      });
  }, []);

  async function sendLink(event: React.FormEvent) {
    event.preventDefault();
    if (!isEmailAddress(email)) {
      setStatus("Enter a valid email.");
      return;
    }
    const auth = clientAuth();
    if (!auth) {
      setStatus("Firebase config missing.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/firebase/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), origin: window.location.origin }),
      });
      const body = await readBody(res);
      if (!body?.ok) {
        setStatus(body?.error ?? `Could not start the sign-in link (${res.status}).`);
        return;
      }
      window.localStorage.setItem(EMAIL_KEY, email.trim());
      if (body.sender === "firebase") {
        if (!body.continueUrl) {
          setStatus("Continue URL missing.");
          return;
        }
        await sendSignInLinkToEmail(auth, email.trim(), {
          url: body.continueUrl,
          handleCodeInApp: true,
        });
        setStatus("Firebase sent the sign-in email. Open it on this browser.");
        return;
      }
      const delivered = await fetch("/api/firebase/deliver-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), origin: window.location.origin }),
      });
      const deliveredBody = await readBody(delivered);
      if (!deliveredBody?.ok) {
        setStatus(deliveredBody?.error ?? `Could not send the sign-in link (${delivered.status}).`);
        return;
      }
      setStatus("Resend sent the sign-in email. Open it on this browser.");
    } catch (error) {
      setStatus(authCode(error));
    } finally {
      setBusy(false);
    }
  }

  async function signOutNow() {
    const auth = clientAuth();
    if (!auth) {
      return;
    }
    await signOut(auth);
    setStatus("Signed out.");
  }

  async function deleteAccount() {
    const auth = clientAuth();
    if (!auth?.currentUser) {
      return;
    }
    setBusy(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch("/api/firebase/delete-account", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = (await res.json()) as { ok?: boolean; error?: string };
      if (!body.ok) {
        setStatus(body.error ?? "Delete failed.");
        return;
      }
      await signOut(auth);
      setStatus("Profile deleted.");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return <p>Loading.</p>;
  }
  if (configMissing) {
    return (
      <p>
        Firebase web config is missing, or the project id is not the preview project. Convex on the
        home page is unchanged.
      </p>
    );
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="text-neutral-300">
        Email link only. The Convex password sign-in on the home page stays as it is.
      </p>
      <p className="text-sm text-neutral-400">{hostNote}</p>
      {user ? (
        <div className="space-y-4">
          <p>Signed in. Profile document: {profile ? "present" : "missing"}.</p>
          <p>Name: {profile?.fullName ?? "…"}</p>
          <div className="flex gap-3">
            <button
              type="button"
              className="rounded bg-neutral-800 px-4 py-2"
              onClick={() => void signOutNow()}
            >
              Sign out
            </button>
            <button
              type="button"
              className="rounded bg-red-900 px-4 py-2"
              disabled={busy}
              onClick={() => void deleteAccount()}
            >
              Delete Firebase profile
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(event) => void sendLink(event)} className="space-y-4">
          <label className="block text-sm" htmlFor="firebase-email">
            Email
          </label>
          <input
            id="firebase-email"
            type="email"
            required={true}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
            placeholder="you@example.com"
          />
          <button type="submit" disabled={busy} className="rounded bg-orange-600 px-4 py-2">
            {busy ? "Sending…" : "Email me a sign-in link"}
          </button>
        </form>
      )}
      {status ? <p className="text-sm text-orange-200">{status}</p> : null}
    </section>
  );
}
