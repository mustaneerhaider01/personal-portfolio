"use client";

import { useCallback, type ReactNode } from "react";

/**
 * Wraps a project visual and tells its CSS when to play (components/projects/ProjectVisual.tsx):
 *   [data-inview]          set once, the first time it scrolls into view: plays the build-up
 *                          (unless intro is "none")
 *   [data-playing="false"] while off-screen: pauses the ambient loops
 * Writes attributes directly, so scrolling never re-renders anything. Looping animations
 * are aligned to the document timeline on mount.
 */
export function VisualFrame({
  children,
  className,
  intro,
}: {
  children: ReactNode;
  className?: string;
  /** "none" skips the build-up: case-study heroes arrive by growing out of the card, already built. */
  intro: "none" | "inview";
}) {
  const observe = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    // Pin the ambient loops to the document clock, so a card and the hero it grows into are
    // on the same frame and the morph between them shows one scene, not two out of step.
    for (const animation of node.getAnimations({ subtree: true })) {
      if (animation.effect?.getTiming().iterations === Infinity) animation.startTime = 0;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        if (visible && intro !== "none") node.setAttribute("data-inview", "");
        node.setAttribute("data-playing", String(visible));
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [intro]);

  return (
    <div ref={observe} aria-hidden data-intro={intro} className={className}>
      {children}
    </div>
  );
}
