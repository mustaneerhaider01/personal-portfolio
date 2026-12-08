"use client";

import { useEffect } from "react";

/**
 * Marks [data-reveal] elements with [data-inview] the first time they scroll
 * into view; CSS in globals.css does the animating. Also picks up elements
 * added later (client-side navigation).
 */
export function RevealObserver() {
  useEffect(() => {
    // Turns off the CSS no-JavaScript fallback (see globals.css).
    document.documentElement.setAttribute("data-reveal-js", "");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-inview", "");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0 },
    );

    const observeWithin = (node: ParentNode) => {
      node.querySelectorAll("[data-reveal]:not([data-inview])").forEach((el) => io.observe(el));
    };
    observeWithin(document);

    const mo = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches("[data-reveal]:not([data-inview])")) io.observe(node);
          observeWithin(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
