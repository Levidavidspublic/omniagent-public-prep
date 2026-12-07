import type { CSSProperties } from "react";

/** Inline style helper that also accepts CSS custom properties. */
export function css(style: Record<string, string>): CSSProperties {
  return style as CSSProperties;
}
