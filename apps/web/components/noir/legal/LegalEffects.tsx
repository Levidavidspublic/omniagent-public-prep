"use client";

import { useEffect } from "react";
import {
  type Cleanup,
  magneticButtons,
  markReady,
  revealOnScroll,
  runAll,
  sceneParallax,
} from "@/components/noir/shared/effects";

/** Contents: a disclosure on a phone, a plain open list on a wide screen. */
function syncContents(): Cleanup {
  const wide = window.matchMedia("(min-width: 1024px)");
  const apply = () => {
    for (const details of document.querySelectorAll<HTMLDetailsElement>(".legal__toc details")) {
      details.open = wide.matches;
    }
  };
  wide.addEventListener("change", apply);
  apply();
  return () => wide.removeEventListener("change", apply);
}

/** Every numbered section rises in on its own, 90ms apart. */
function staggerSections(): void {
  for (const column of document.querySelectorAll<HTMLElement>(".legal__col")) {
    let index = 0;
    for (const heading of column.querySelectorAll<HTMLElement>(":scope > h2")) {
      const delay = `${(index * 0.09).toFixed(2)}s`;
      index += 1;
      heading.classList.add("reveal");
      heading.style.setProperty("--d", delay);
      let next = heading.nextElementSibling as HTMLElement | null;
      while (next && next.tagName === "P") {
        next.classList.add("reveal");
        next.style.setProperty("--d", delay);
        next = next.nextElementSibling as HTMLElement | null;
      }
    }
  }
}

/** Motion for the legal pages. Renders nothing. */
export function LegalEffects() {
  useEffect(() => {
    staggerSections();
    markReady();
    return runAll([
      syncContents(),
      revealOnScroll("is-in"),
      magneticButtons(".button"),
      sceneParallax([
        { selector: ".plate--scene .plate__img", pointer: 0.25, scroll: 0.12 },
        { selector: ".scene__word", pointer: 0.85, scroll: 0.65 },
        { selector: ".legal__chip", pointer: 1, scroll: 0.9 },
      ]),
    ]);
  }, []);
  return null;
}
