"use client";

import { useEffect } from "react";

/**
 * Magnetic buttons: while the mouse is over a button it drifts toward the cursor
 * (28% of the cursor's offset from the button's centre) and eases back on leave.
 * Applies to every .btn / .btn-primary / .btn-ghost and anything with [data-magnetic].
 *
 * One delegated listener; the movement uses the CSS `translate` property with its own
 * 0.5s transition appended to the element's existing transitions. Mouse and trackpad
 * only, and off with reduced motion.
 */

const SELECTOR = ".btn, .btn-primary, .btn-ghost, [data-magnetic]";
const STRENGTH = 0.28;
const EASE = "0.5s cubic-bezier(0.16, 1, 0.3, 1)";

export function MagneticTracker() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current: HTMLElement | null = null;
    let frame = 0;
    let pending: { x: number; y: number } | null = null;

    /** Add a translate transition next to whatever the element already transitions. */
    const prepare = (el: HTMLElement) => {
      if (el.dataset.magneticReady) return;
      el.dataset.magneticReady = "";
      const style = getComputedStyle(el);
      const properties = style.transitionProperty;
      if (properties === "all" || properties.split(", ").includes("translate")) return;
      if (properties === "none") {
        el.style.transition = `translate ${EASE}`;
        return;
      }
      el.style.transitionProperty = `${properties}, translate`;
      el.style.transitionDuration = `${style.transitionDuration}, 0.5s`;
      el.style.transitionTimingFunction = `${style.transitionTimingFunction}, cubic-bezier(0.16, 1, 0.3, 1)`;
      el.style.transitionDelay = `${style.transitionDelay}, 0s`;
    };

    const release = () => {
      if (current) current.style.translate = "";
      current = null;
    };

    const flush = () => {
      frame = 0;
      if (!current || !pending) return;
      const rect = current.getBoundingClientRect();
      // Measure from the resting centre, not the already-shifted one.
      // getBoundingClientRect includes the in-flight (animated) translate, so subtract that one.
      const live = getComputedStyle(current).translate;
      const [shiftX = 0, shiftY = 0] = (live === "none" ? "0px 0px" : live).split(" ").map((value) => parseFloat(value) || 0);
      const dx = pending.x - (rect.left + rect.width / 2 - shiftX);
      const dy = pending.y - (rect.top + rect.height / 2 - shiftY);
      current.style.translate = `${(dx * STRENGTH).toFixed(2)}px ${(dy * STRENGTH).toFixed(2)}px`;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(SELECTOR) : null;
      const el = target && !target.matches(":disabled, [aria-disabled='true']") ? target : null;
      if (el !== current) {
        release();
        if (el) {
          prepare(el);
          current = el;
        }
      }
      if (!current) return;
      pending = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onLeaveWindow = (event: PointerEvent) => {
      if (!event.relatedTarget) release();
    };

    let active = false;
    const start = () => {
      if (active) return;
      active = true;
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeaveWindow, { passive: true });
      window.addEventListener("blur", release);
    };
    const stop = () => {
      if (!active) return;
      active = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("blur", release);
      cancelAnimationFrame(frame);
      release();
    };

    const sync = () => (fine.matches && !reduced.matches ? start() : stop());
    sync();
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return null;
}
