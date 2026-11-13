import type { Transition, Variants } from "motion/react";

type Bezier = [number, number, number, number];

export const ease: Record<
  "outQuad" | "outQuart" | "outExpo" | "inOutCubic" | "drawer",
  Bezier
> = {
  outQuad: [0.25, 0.46, 0.45, 0.94],
  outQuart: [0.165, 0.84, 0.44, 1],
  outExpo: [0.19, 1, 0.22, 1],
  inOutCubic: [0.645, 0.045, 0.355, 1],
  drawer: [0.32, 0.72, 0, 1],
};

/** Seconds (motion/react units). */
export const duration = {
  press: 0.15,
  fast: 0.2,
  base: 0.25,
  slow: 0.4,
} as const;

export const spring = {
  /** Default for UI state swaps — no overshoot. */
  snappy: { type: "spring", duration: 0.3, bounce: 0 },
  /** End of a drag / playful moments only. */
  soft: { type: "spring", duration: 0.5, bounce: 0.15 },
} satisfies Record<string, Transition>;


export const blurSlide: Variants = {
  initial: { opacity: 0, y: -10, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: 10, filter: "blur(4px)" },
};
