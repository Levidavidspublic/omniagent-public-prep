// DOM behaviour shared by the Noir screens, ported from the Open Design export:
// reveal on scroll (in and back out), pointer + scroll parallax capped at 12px,
// and magnetic buttons. Every helper returns its own clean-up function, and all
// of them stand still under prefers-reduced-motion.

export type Cleanup = () => void;

export type ParallaxLayer = {
  selector: string;
  /** How far the layer follows the pointer (1 = the full 12px budget). */
  pointer: number;
  /** How much of the scroll drift it takes. */
  scroll: number;
};

const MAX_SHIFT = 12;

export function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function finePointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

function clamp(value: number): number {
  return Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, value));
}

/** The layout script hides `.reveal` blocks before first paint; this tells it the page woke up. */
export function markReady(): void {
  document.documentElement.setAttribute("data-noir", "ready");
  document.documentElement.classList.remove("no-js");
}

export function revealOnScroll(onClass: string): Cleanup {
  const blocks = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    for (const block of blocks) {
      block.classList.add(onClass);
    }
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle(onClass, entry.isIntersecting);
      }
    },
    { threshold: 0.12 }
  );
  for (const block of blocks) {
    observer.observe(block);
  }
  return () => observer.disconnect();
}

export function sceneParallax(layers: ParallaxLayer[]): Cleanup {
  if (reducedMotion()) {
    return () => undefined;
  }
  let pointerX = 0;
  let pointerY = 0;
  let scrollY = window.scrollY;
  let frame: number | null = null;

  function draw() {
    frame = null;
    const drift = clamp(scrollY * 0.06);
    for (const layer of layers) {
      const x = clamp(pointerX * layer.pointer);
      const y = clamp(pointerY * layer.pointer - drift * layer.scroll);
      for (const node of document.querySelectorAll<HTMLElement>(layer.selector)) {
        node.style.translate = `${x}px ${y}px`;
      }
    }
  }
  function schedule() {
    if (frame === null) {
      frame = window.requestAnimationFrame(draw);
    }
  }
  function onPointer(event: PointerEvent) {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 24;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 18;
    schedule();
  }
  function onScroll() {
    scrollY = window.scrollY;
    schedule();
  }
  const fine = finePointer();
  if (fine) {
    window.addEventListener("pointermove", onPointer, { passive: true });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  schedule();
  return () => {
    if (fine) {
      window.removeEventListener("pointermove", onPointer);
    }
    window.removeEventListener("scroll", onScroll);
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
    }
  };
}

export function magneticButtons(selector: string): Cleanup {
  if (reducedMotion() || !finePointer()) {
    return () => undefined;
  }
  const undo: Cleanup[] = [];
  for (const button of document.querySelectorAll<HTMLElement>(selector)) {
    const move = (event: PointerEvent) => {
      const box = button.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * 0.18;
      const y = (event.clientY - box.top - box.height / 2) * 0.25;
      button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const leave = () => {
      button.style.translate = "";
    };
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", leave);
    undo.push(() => {
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", leave);
      button.style.translate = "";
    });
  }
  return () => {
    for (const step of undo) {
      step();
    }
  };
}

export function runAll(steps: Cleanup[]): Cleanup {
  return () => {
    for (const step of steps) {
      step();
    }
  };
}
