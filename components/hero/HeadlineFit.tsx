"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Keeps the hero description no wider than the headline's longest line.
 *
 * A wrapped heading's box is as wide as the space it was given, not as wide as its
 * longest line, so CSS alone can't size the description to the text above it. This
 * measures the headline's lines (its words are inline-block masks, see splitWords)
 * and writes the widest one as --headline-w on the wrapper; the description uses it
 * as its max-width. Without JavaScript it falls back to the headline's box width.
 */
export function HeadlineFit({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const heading = root?.querySelector("h1");
    if (!root || !heading) return;

    const measure = () => {
      const words = heading.querySelectorAll<HTMLElement>(":scope .word-mask");
      if (words.length === 0) {
        root.style.removeProperty("--headline-w");
        return;
      }
      let widest = 0;
      let line: { top: number; left: number; right: number; height: number } | null = null;
      for (const word of words) {
        // Nested masks (an atomic phrase) are measured as their outer mask.
        if (word.parentElement?.closest(".word-mask")) continue;
        const rect = word.getBoundingClientRect();
        if (!line || rect.top > line.top + line.height / 2) {
          if (line) widest = Math.max(widest, line.right - line.left);
          line = { top: rect.top, left: rect.left, right: rect.right, height: rect.height };
        } else {
          line.left = Math.min(line.left, rect.left);
          line.right = Math.max(line.right, rect.right);
        }
      }
      if (line) widest = Math.max(widest, line.right - line.left);
      root.style.setProperty("--headline-w", `${Math.ceil(widest)}px`);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(heading);
    // Lines can rewrap once the display fonts finish loading.
    void document.fonts?.ready.then(measure);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
