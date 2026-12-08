"use client";

import { useEffect } from "react";

/**
 * Feeds the pointer position into any hovered [data-spotlight] element as
 * --spot-x / --spot-y, so its glow and border highlight follow the cursor
 * (styles in globals.css). One delegated listener, throttled to animation frames.
 */
export function SpotlightTracker() {
  useEffect(() => {
    let frame = 0;
    let pending: { el: HTMLElement; x: number; y: number } | null = null;

    const flush = () => {
      frame = 0;
      if (!pending) return;
      const { el, x, y } = pending;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${x - rect.left}px`);
      el.style.setProperty("--spot-y", `${y - rect.top}px`);
      pending = null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-spotlight]") : null;
      if (!el) return;
      pending = { el, x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(flush);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
