"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  as?: "div" | "li" | "article" | "section";
};

/** Fades and lifts content in once it scrolls into view. Static for reduced motion. */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: Props) {
  const Component = m[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      // Starts as soon as any part is on screen, so nothing visible is ever left blank.
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Component>
  );
}
