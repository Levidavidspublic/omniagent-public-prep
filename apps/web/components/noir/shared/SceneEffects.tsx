"use client";

import { useEffect } from "react";
import {
  magneticButtons,
  markReady,
  type ParallaxLayer,
  revealOnScroll,
  runAll,
  sceneParallax,
} from "@/components/noir/shared/effects";

const LAYERS: Record<"waiting" | "shell", ParallaxLayer[]> = {
  waiting: [
    { selector: ".scene__img", pointer: 0.25, scroll: 0.12 },
    { selector: ".scene__word", pointer: 0.9, scroll: 0.7 },
    { selector: ".scene__caption", pointer: 0.45, scroll: 0.3 },
    { selector: ".float-chip", pointer: 1, scroll: 0.9 },
  ],
  shell: [
    { selector: ".scene__img", pointer: 0.25, scroll: 0.12 },
    { selector: ".scene__word", pointer: 0.9, scroll: 0.7 },
    { selector: ".float-chip", pointer: 1, scroll: 0.9 },
    { selector: ".scene__caption", pointer: 0.4, scroll: 0.3 },
  ],
};

/** Motion for the painted-scene screens (waiting, plans, checkout). Renders nothing. */
export function SceneEffects({ kind }: { kind: "waiting" | "shell" }) {
  useEffect(() => {
    markReady();
    return runAll([
      revealOnScroll("is-in"),
      sceneParallax(LAYERS[kind]),
      magneticButtons(".button:not([disabled])"),
    ]);
  }, [kind]);
  return null;
}
