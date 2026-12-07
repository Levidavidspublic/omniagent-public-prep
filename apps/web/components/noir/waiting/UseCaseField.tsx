"use client";

import { useRef, useState } from "react";

type Props = { label: string; placeholder: string; initial: string };

/** The optional "what would you use it for?" answer. Saved quietly on blur or Enter. */
export function UseCaseField({ label, placeholder, initial }: Props) {
  const [value, setValue] = useState(initial);
  const saved = useRef(initial);

  async function save() {
    const next = value.trim();
    if (next === saved.current) {
      return;
    }
    const previous = saved.current;
    saved.current = next;
    try {
      const response = await fetch("/api/waitlist/note", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ useCase: next }),
      });
      if (!response.ok) {
        // Not saved (busy, signed out, store down): the next blur tries again.
        saved.current = previous;
      }
    } catch {
      // Nothing to show: the answer is optional and the next blur tries again.
      saved.current = previous;
    }
  }

  return (
    <label className="field" data-component="input">
      <span className="field__label">{label}</span>
      <input
        className="input"
        maxLength={280}
        name="use-case"
        onBlur={save}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          }
        }}
        placeholder={placeholder}
        type="text"
        value={value}
      />
    </label>
  );
}
