import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Seconds to wait once in view. */
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  as?: "div" | "li" | "article" | "section";
};

/**
 * Fades and lifts a block in the first time it scrolls into view. Pure CSS
 * ([data-reveal] in globals.css, triggered by RevealObserver), so it ships no
 * JavaScript of its own. Static for reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 28, as: Tag = "div" }: Props) {
  return (
    <Tag data-reveal className={className} style={{ "--d": `${delay}s`, "--reveal-y": `${y}px` }}>
      {children}
    </Tag>
  );
}
