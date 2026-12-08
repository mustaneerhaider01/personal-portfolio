"use client";

import "lenis/dist/lenis.css";

import Lenis from "lenis";
import { useEffect } from "react";

import { scrollToElement, setLenis } from "@/lib/smooth-scroll";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Inertial wheel scrolling (Lenis): each wheel tick eases towards its target
 * instead of jumping. Touch and trackpad momentum stay native. Skipped for
 * visitors who prefer reduced motion.
 *
 * Scrollable panels inside the page (search results, chat, mobile menu) opt
 * out with `data-lenis-prevent` so they keep scrolling on their own.
 */
export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION);
    let lenis: Lenis | null = null;

    const sync = () => {
      if (media.matches) {
        lenis?.destroy();
        lenis = null;
      } else if (!lenis) {
        // stopInertiaOnNavigate: a glide in progress shouldn't carry over to the next page.
        lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: true, stopInertiaOnNavigate: true });
      }
      setLenis(lenis);
    };
    sync();
    media.addEventListener("change", sync);

    // Same-page section links ("#work", "/#work" on the home page) glide there too.
    // Capture phase, before Next's <Link> handles the click: Link skips navigation
    // when the event is already defaultPrevented but still runs its own onClick
    // (the mobile menu uses that to close).
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      scrollToElement(target);
      if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      media.removeEventListener("change", sync);
      document.removeEventListener("click", onClick, true);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
