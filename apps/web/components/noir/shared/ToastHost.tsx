"use client";

import { useEffect, useRef, useState } from "react";

export const TOAST_EVENT = "noir:toast";

/** Shows a quiet toast for four seconds. Any element with data-toast-message triggers it on click. */
export function showToast(text: string): void {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: text }));
}

export function ToastHost() {
  const [text, setText] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const show = (message: string) => {
      setText(message);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setText(null), 4000);
    };
    const onToast = (event: Event) => show((event as CustomEvent<string>).detail);
    const onClick = (event: MouseEvent) => {
      const source = (event.target as Element | null)?.closest?.("[data-toast-message]");
      const message = source?.getAttribute("data-toast-message");
      if (message) {
        show(message);
      }
    };
    window.addEventListener(TOAST_EVENT, onToast);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="toast"
      data-toast={true}
      hidden={text === null}
      role="status"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 20 20"
        width="16"
      >
        <path d="M4 10.5l4 4 8-9" />
      </svg>
      <span data-toast-text={true}>{text}</span>
    </div>
  );
}
