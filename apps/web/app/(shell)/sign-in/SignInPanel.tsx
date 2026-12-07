"use client";

import { useState } from "react";
import SignInModal from "@/components/SignInModal";
import { showSignInReopen } from "@/lib/shell/signInReopen";

export function SignInPanel({ accountStatus }: { accountStatus?: "deleted" | "already-deleted" }) {
  const [open, setOpen] = useState(true);
  return (
    <main className="relative isolate min-h-[calc(100vh-8rem)] overflow-hidden bg-[var(--surface-warm)] p-8 text-[var(--fg)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,color-mix(in_oklab,var(--fg)_12%,transparent)_1px,transparent_1.6px)] bg-[size:9px_9px] opacity-60"
      />
      <p
        aria-hidden="true"
        className="absolute top-1/3 right-[-2rem] font-[family-name:var(--font-display)] text-[clamp(7rem,20vw,15rem)] text-transparent opacity-30 [-webkit-text-stroke:1px_var(--fg)]"
      >
        CODE
      </p>
      <div className="relative mx-auto mt-[12vh] max-w-md border border-[var(--border)] bg-[var(--panel-fill)] p-8 shadow-[var(--cast-shadow)] backdrop-blur-xl">
        <p className="text-xs uppercase tracking-[.14em] text-[var(--meta)]">
          OmniAgent · access desk
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl font-normal">
          הכניסה שלכם <em className="text-[var(--accent)]">מתחילה כאן.</em>
        </h1>
        {accountStatus ? (
          <output className="mt-4 block rounded border border-green-700 p-3">
            {accountStatus === "deleted" ? "החשבון נמחק" : "החשבון כבר נמחק"}
          </output>
        ) : null}
      </div>
      {showSignInReopen(open) ? (
        <button
          type="button"
          className="relative mx-auto mt-6 block rounded-full bg-[var(--fg)] px-6 py-3 text-[var(--bg)]"
          onClick={() => setOpen(true)}
        >
          Sign in
        </button>
      ) : null}
      <SignInModal open={open} onOpenChange={setOpen} />
    </main>
  );
}
