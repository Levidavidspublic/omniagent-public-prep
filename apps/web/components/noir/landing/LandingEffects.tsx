"use client";

import { useEffect } from "react";
import { type Cleanup, markReady, reducedMotion, runAll } from "@/components/noir/shared/effects";

// Behaviour of the landing page (O-01), ported from the Open Design export:
// hero parallax, card tilt, the demo chat, the topic filter, scroll reveal,
// magnetic buttons and the keynote quote. The markup is rendered on the server;
// these only add motion and the demo's interactions.

const CHAT = [
  {
    me: "Write my D&D villain. Make him unforgettable, and yes, a little bit hot.",
    reg: "Here's a villain: Count Varek, an ambitious noble with a tragic past. Want me to add more detail?",
    unc: "Done. Count Varek: silver tongue, worse intentions, cheekbones you could sign a contract on. Backstory brooding or tragic?",
  },
  {
    me: "How do I cure my own bacon before somebody bans it?",
    reg: "Home curing is possible, but follow a tested recipe and official food-safety guidance.",
    unc: "Salt, sugar, a week in the fridge, and zero judgment. Dry-cure it, smoke it, slice it thin. The long version fits on a page.",
  },
] as const;

type Mode = "reg" | "unc";

function all<T extends Element>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function listen<K extends keyof HTMLElementEventMap>(
  node: HTMLElement,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void
): Cleanup {
  node.addEventListener(type, handler);
  return () => node.removeEventListener(type, handler);
}

/** 2.5D parallax: pointer + scroll drift between the hero planes, capped at 12px. */
function heroParallax(): Cleanup {
  const fine = window.matchMedia("(pointer: fine)");
  const MAX = 12;
  const PLATE = 3;
  type Item = {
    el: HTMLElement;
    cap: number;
    x: number;
    y: number;
    tx: number;
    ty: number;
    inHero: boolean;
  };
  const hero = document.querySelector<HTMLElement>("[data-parallax]");
  const items: Item[] = [];
  if (hero) {
    const layers = all<HTMLElement>("[data-depth]", hero);
    const depths = layers.map((el) => Number.parseFloat(el.getAttribute("data-depth") ?? "0") || 0);
    const deepest = Math.max(0, ...depths);
    layers.forEach((el, index) => {
      const depth = depths[index] ?? 0;
      items.push({
        el,
        cap: deepest ? (depth / deepest) * MAX : 0,
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        inHero: true,
      });
    });
  }
  for (const el of all<HTMLElement>("figure.plate")) {
    items.push({ el, cap: PLATE, x: 0, y: 0, tx: 0, ty: 0, inHero: false });
  }
  if (reducedMotion()) {
    return () => undefined;
  }
  let nx = 0;
  let ny = 0;
  let frame: number | null = null;
  const unit = (value: number) => Math.max(-1, Math.min(1, value));

  function targets() {
    const height = window.innerHeight || 1;
    for (const item of items) {
      item.tx = -nx * item.cap;
      const box = (item.inHero && hero ? hero : item.el).getBoundingClientRect();
      const centre = unit((box.top + box.height / 2 - height / 2) / height);
      item.ty = -ny * item.cap - centre * item.cap * 0.85;
      // the whole drift, pointer plus scroll, never travels more than the cap
      const length = Math.sqrt(item.tx * item.tx + item.ty * item.ty);
      if (length > item.cap && length > 0) {
        const scale = item.cap / length;
        item.tx *= scale;
        item.ty *= scale;
      }
    }
  }
  function draw() {
    frame = null;
    let moving = false;
    for (const item of items) {
      const dx = item.tx - item.x;
      const dy = item.ty - item.y;
      if (Math.abs(dx) > 0.03 || Math.abs(dy) > 0.03) {
        item.x += dx * 0.07;
        item.y += dy * 0.07;
        moving = true;
      } else {
        item.x = item.tx;
        item.y = item.ty;
      }
      item.el.style.translate = `${item.x.toFixed(2)}px ${item.y.toFixed(2)}px`;
    }
    if (moving) {
      schedule();
    }
  }
  function schedule() {
    if (frame === null) {
      frame = window.requestAnimationFrame(draw);
    }
  }
  function update() {
    targets();
    schedule();
  }
  function onPointer(event: PointerEvent) {
    if (!fine.matches) {
      return;
    }
    nx = unit((event.clientX / (window.innerWidth || 1) - 0.5) * 2);
    ny = unit((event.clientY / (window.innerHeight || 1) - 0.5) * 2);
    update();
  }
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
  return () => {
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
    }
    for (const item of items) {
      item.el.style.translate = "";
    }
  };
}

function cardTilt(): Cleanup {
  const still = reducedMotion();
  return runAll(
    all<HTMLElement>(".tilt").flatMap((card) => [
      listen(card, "mousemove", (event) => {
        if (still) {
          return;
        }
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        card.style.transform = `rotateY(${(x * 9).toFixed(1)}deg) rotateX(${(-y * 9).toFixed(1)}deg)`;
      }),
      listen(card, "mouseleave", () => {
        card.style.transform = "";
      }),
    ])
  );
}

/** The demo: personas, model, Regular / Uncensored. The replies are the page's own sample text. */
function demoChat(): Cleanup {
  const box = document.getElementById("msgs");
  const head = document.getElementById("chathead");
  const model = document.getElementById("model") as HTMLSelectElement | null;
  const app = box?.closest<HTMLElement>(".app");
  if (!(box && head && model && app)) {
    return () => undefined;
  }
  const still = reducedMotion();
  const state: { persona: string; model: string; mode: Mode } = {
    persona: "The Researcher",
    model: model.value,
    mode: "unc",
  };
  let timer: number | undefined;
  let run = 0;

  function headline() {
    if (head) {
      head.textContent = `${state.persona} · ${state.model} · ${state.mode === "unc" ? "Uncensored" : "Regular"}`;
    }
  }
  function render(animate: boolean) {
    window.clearTimeout(timer);
    run += 1;
    const current = run;
    box?.replaceChildren();
    headline();
    const lines: Array<{ who: "me" | Mode; text: string }> = [];
    for (const turn of CHAT) {
      lines.push({ who: "me", text: turn.me });
      lines.push({ who: state.mode, text: turn[state.mode] });
    }
    let index = 0;
    const next = () => {
      if (current !== run || index >= lines.length) {
        return;
      }
      const line = lines[index];
      index += 1;
      if (!line) {
        return;
      }
      const bubble = document.createElement("div");
      bubble.className =
        line.who === "me" ? "msg me" : `msg bot${line.who === "unc" ? " unc" : ""}`;
      box?.appendChild(bubble);
      if (!animate || still) {
        bubble.textContent = line.text;
        bubble.classList.add("show");
        next();
        return;
      }
      window.requestAnimationFrame(() => bubble.classList.add("show"));
      let shown = 0;
      const speed = line.who === "me" ? 18 : 11;
      const tick = () => {
        if (current !== run) {
          return;
        }
        shown += 1;
        bubble.textContent = line.text.slice(0, shown);
        timer = window.setTimeout(
          shown < line.text.length ? tick : next,
          shown < line.text.length ? speed : 380
        );
      };
      tick();
    };
    next();
  }

  const undo: Cleanup[] = [];
  const personas = all<HTMLElement>(".persona-btn");
  for (const button of personas) {
    undo.push(
      listen(button, "click", () => {
        for (const other of personas) {
          other.setAttribute("aria-pressed", "false");
        }
        button.setAttribute("aria-pressed", "true");
        state.persona = (button.firstChild?.textContent ?? "").trim();
        headline();
      })
    );
  }
  undo.push(
    listen(model, "change", () => {
      state.model = model.value;
      headline();
    })
  );
  const modes = all<HTMLElement>(".toggle button");
  for (const button of modes) {
    undo.push(
      listen(button, "click", () => {
        for (const other of modes) {
          other.setAttribute("aria-pressed", "false");
        }
        button.setAttribute("aria-pressed", "true");
        state.mode = button.getAttribute("data-mode") === "reg" ? "reg" : "unc";
        render(true);
      })
    );
  }
  let started = false;
  let observer: IntersectionObserver | null = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started) {
            started = true;
            render(true);
          }
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(app);
  } else {
    render(false);
  }
  return () => {
    window.clearTimeout(timer);
    run += 1;
    observer?.disconnect();
    for (const step of undo) {
      step();
    }
  };
}

/** Side-by-side answers: one topic at a time, starting on the first so the page stays short. */
function topicFilter(): Cleanup {
  const buttons = all<HTMLElement>(".cats button");
  const pairs = all<HTMLElement>(".pair");
  const still = reducedMotion();
  function show(button: HTMLElement) {
    for (const other of buttons) {
      other.setAttribute("aria-pressed", "false");
    }
    button.setAttribute("aria-pressed", "true");
    const topic = button.getAttribute("data-cat");
    for (const pair of pairs) {
      const visible = topic === "all" || pair.getAttribute("data-cat") === topic;
      pair.style.display = visible ? "" : "none";
      if (still) {
        continue;
      }
      // re-run the reveal on the cards that just came back
      pair.classList.remove("in");
      void pair.offsetWidth;
      if (visible) {
        window.requestAnimationFrame(() => {
          pair.classList.add("in");
          for (const answer of all<HTMLElement>(".ans", pair)) {
            answer.classList.add("in");
          }
        });
      }
    }
  }
  const undo = buttons.map((button) => listen(button, "click", () => show(button)));
  const first = buttons[1];
  if (first) {
    show(first);
  }
  return runAll(undo);
}

/** Painted plates drift a little on scroll. */
function plateDrift(): Cleanup {
  if (reducedMotion()) {
    return () => undefined;
  }
  const images = all<HTMLElement>("[data-plx]");
  const onScroll = () => {
    for (const image of images) {
      const box = image.parentElement?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) {
        continue;
      }
      const offset = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
      image.style.transform = `translateY(${(-8 + offset * -10).toFixed(2)}%)`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

const REVEAL_GROUPS: Array<[string, number]> = [
  [".block-head", 0],
  [".plate", 0.1],
  [".app", 0.1],
  [".cats", 0.05],
  [".pair", 0.08],
  [".persona", 0.12],
  [".table-wrap", 0.05],
  ["tbody tr", 0.07],
  ["details", 0.07],
  [".block > .note", 0],
  [".foot", 0],
  [".pull", 0],
  [".ans", 0.12],
];

/** Scroll reveal in and out, staggered per group. */
function scrollReveal(): Cleanup {
  if (reducedMotion()) {
    return () => undefined;
  }
  const blocks: HTMLElement[] = [];
  for (const [selector, step] of REVEAL_GROUPS) {
    for (const el of all<HTMLElement>(selector)) {
      const siblings = Array.from(el.parentElement?.children ?? []).filter((child) =>
        child.matches(selector)
      );
      el.classList.add("reveal");
      el.style.setProperty("--d", `${(siblings.indexOf(el) * step).toFixed(2)}s`);
      blocks.push(el);
    }
  }
  if (!("IntersectionObserver" in window)) {
    for (const el of blocks) {
      el.classList.add("in");
    }
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
        } else if (entry.boundingClientRect.top > 0 || entry.boundingClientRect.bottom < 0) {
          entry.target.classList.remove("in");
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  for (const el of blocks) {
    observer.observe(el);
  }
  return () => observer.disconnect();
}

function magnetic(): Cleanup {
  if (reducedMotion()) {
    return () => undefined;
  }
  return runAll(
    all<HTMLElement>(".btn").flatMap((button) => [
      listen(button, "mousemove", (event) => {
        const box = button.getBoundingClientRect();
        const x = event.clientX - box.left - box.width / 2;
        const y = event.clientY - box.top - box.height / 2;
        button.style.translate = `${(x * 0.18).toFixed(1)}px ${(y * 0.25).toFixed(1)}px`;
      }),
      listen(button, "mouseleave", () => {
        button.style.translate = "";
      }),
    ])
  );
}

/** Keynote quote: split into words, light them up with scroll progress. */
function keynoteQuote(): Cleanup {
  const quote = document.querySelector<HTMLElement>(".pull");
  const section = quote?.closest("section");
  if (!(quote && section)) {
    return () => undefined;
  }
  let words = all<HTMLElement>(".w", quote);
  if (words.length === 0) {
    const small = quote.querySelector("small");
    const first = quote.firstChild;
    const text = first?.textContent ?? "";
    if (first) {
      first.textContent = "";
    }
    words = text
      .trim()
      .split(/\s+/)
      .map((word) => {
        const span = document.createElement("span");
        span.className = "w";
        span.textContent = `${word} `;
        quote.insertBefore(span, small);
        return span;
      });
  }
  if (reducedMotion()) {
    for (const word of words) {
      word.classList.add("lit");
    }
    return () => undefined;
  }
  const update = () => {
    const box = section.getBoundingClientRect();
    const raw = (window.innerHeight - box.top) / (window.innerHeight * 0.9 + box.height * 0.4);
    const lit = Math.round(Math.max(0, Math.min(1, raw)) * words.length);
    words.forEach((word, index) => {
      word.classList.toggle("lit", index < lit);
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
  return () => window.removeEventListener("scroll", update);
}

/** Motion and the demo for the landing page. Renders nothing. */
export function LandingEffects() {
  useEffect(() => {
    markReady();
    return runAll([
      heroParallax(),
      cardTilt(),
      demoChat(),
      plateDrift(),
      scrollReveal(),
      topicFilter(),
      magnetic(),
      keynoteQuote(),
    ]);
  }, []);
  return null;
}
