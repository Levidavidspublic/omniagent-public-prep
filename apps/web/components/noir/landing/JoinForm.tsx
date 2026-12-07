"use client";

import { type FormEvent, useId, useState } from "react";
import { css } from "@/lib/noir/css";

export type JoinProblem = "email" | "rate" | "unavailable" | "origin";

type Props = {
  button: string;
  emailLabel: string;
  sending: string;
  note: string;
  done: string;
  /** One sentence per problem, already in the page's language. */
  problems: Record<JoinProblem, string>;
  /** Set when a plain form post (no script) came back with a problem. */
  initialProblem: JoinProblem | null;
};

/**
 * The email join form of the landing page. Posts to /api/waitlist; on success
 * the visitor goes to the waiting screen. Without scripts the same form posts
 * normally and the server redirects.
 */
export function JoinForm({
  button,
  emailLabel,
  sending,
  note,
  done,
  problems,
  initialProblem,
}: Props) {
  const problemId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState<JoinProblem | null>(initialProblem);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") {
      return;
    }
    setStatus("sending");
    setProblem(null);
    const fields = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, hp_extra: fields.get("hp_extra") ?? "" }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (response.ok && result?.ok) {
        setStatus("done");
        window.location.assign("/waiting");
        return;
      }
      const known: JoinProblem[] = ["email", "rate", "unavailable", "origin"];
      const code = known.find((name) => name === result?.error) ?? "unavailable";
      setProblem(code);
    } catch {
      setProblem("unavailable");
    }
    setStatus("idle");
  }

  return (
    <>
      <form
        action="/api/waitlist"
        className="join"
        method="post"
        onSubmit={submit}
        style={status === "done" ? css({ display: "none" }) : undefined}
      >
        <input
          aria-describedby={problem === "email" ? problemId : undefined}
          aria-invalid={problem === "email" ? true : undefined}
          aria-label={emailLabel}
          autoComplete="email"
          name="email"
          onChange={(event) => {
            setEmail(event.target.value);
            if (problem === "email") {
              setProblem(null);
            }
          }}
          placeholder="you@email.com"
          required={true}
          type="email"
          value={email}
        />
        {/* Left empty by people; bots that fill every field give themselves away.
            The name means nothing to a browser, so autofill leaves it alone. */}
        <input
          aria-hidden="true"
          autoComplete="off"
          name="hp_extra"
          style={css({ position: "absolute", left: "-9999px", width: "1px", height: "1px" })}
          tabIndex={-1}
          type="text"
        />
        <button className="btn" disabled={status === "sending"} type="submit">
          <span>{button}</span>
        </button>
      </form>
      <p className="note">
        <span>{note}</span>
        <span role="status">{status === "sending" ? ` ${sending}` : null}</span>
      </p>
      {problem ? (
        <p className="note" id={problemId} role="alert">
          <span>{problems[problem]}</span>
        </p>
      ) : null}
      <p className="ok" style={status === "done" ? css({ display: "block" }) : undefined}>
        <span>{done}</span>
      </p>
    </>
  );
}
