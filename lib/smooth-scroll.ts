import type Lenis from "lenis";

/** The page's Lenis instance, set by <SmoothScroll>; null when smoothing is off (reduced motion). */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/**
 * Scroll the page so `target` sits below the fixed header. Lenis and the native
 * fallback both honour `scroll-padding-top` on <html>.
 */
export function scrollToElement(target: Element) {
  if (lenis) {
    lenis.scrollTo(target as HTMLElement);
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** Jump to a scroll position at once, keeping Lenis in step. */
export function jumpTo(y: number) {
  window.scrollTo({ top: y, behavior: "instant" });
  if (!lenis) return;
  // Lenis caches the page height; after a route change it would clamp to the old page's.
  lenis.resize();
  lenis.scrollTo(y, { immediate: true, force: true });
}
