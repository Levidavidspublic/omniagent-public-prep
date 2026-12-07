import type { HTMLAttributes, ReactNode } from "react";

type SurfaceProps = HTMLAttributes<HTMLElement> & { children: ReactNode };

function classes(surface: string, className?: string) {
  return ["noir-surface", `noir-surface--${surface}`, className].filter(Boolean).join(" ");
}

/** The printed page plane used by each public Noir screen. */
export function Paper({ children, className, ...props }: SurfaceProps) {
  return (
    <main className={classes("paper", className)} {...props}>
      {children}
    </main>
  );
}

/** A raised editorial sheet. */
export function Sheet({ children, className, ...props }: SurfaceProps) {
  return (
    <section className={classes("sheet", className)} {...props}>
      {children}
    </section>
  );
}

/** A framed image or print plate. */
export function Plate({ children, className, ...props }: SurfaceProps) {
  return (
    <figure className={classes("plate", className)} {...props}>
      {children}
    </figure>
  );
}

/** A compact content card. */
export function Card({ children, className, ...props }: SurfaceProps) {
  return (
    <section className={classes("card", className)} {...props}>
      {children}
    </section>
  );
}

/** A short metadata or state label. */
export function Pill({ children, className, ...props }: SurfaceProps) {
  return (
    <span className={classes("pill", className)} {...props}>
      {children}
    </span>
  );
}
