"use client";

import { useEffect, useRef } from "react";

/**
 * "Comet" cursor: a gold dot that tracks the pointer exactly, and a trailing
 * ring that stretches along the direction of travel and settles when you stop.
 *
 * Context states (via the hovered element):
 *  - links, buttons, hover cards → ring swells with a gold tint around the dot
 *  - [data-cursor-label="View"] → ring becomes a filled disc showing the label
 *  - text inputs / textareas    → custom cursor hides, native I-beam returns
 *
 * Only on fine pointers (mouse / trackpad) without reduced motion. Positions are
 * written straight to the DOM in a rAF loop, so React never re-renders per frame;
 * the loop sleeps once the ring has caught up and wakes on the next pointer event.
 */

const INTERACTIVE = "a, button, [role='button'], summary, label[for], select, [role='option'], [data-spotlight]";
const TEXT_ENTRY =
  "input:not([type='checkbox']):not([type='radio']):not([type='submit']), textarea, [contenteditable='true']";

type Mode = "default" | "hover" | "label" | "text";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let frame = 0;
    let active = false;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let mode: Mode = "default";
    let visible = false;
    let pressed = false;
    let last = 0;

    /** Start the loop if it's asleep. */
    const wake = () => {
      if (!active || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const setMode = (next: Mode, text = "") => {
      if (next === mode && label.textContent === text) return;
      mode = next;
      ring.dataset.mode = next;
      dot.dataset.mode = next;
      label.textContent = text;
    };

    const setVisible = (next: boolean) => {
      if (next === visible) return;
      visible = next;
      ring.dataset.visible = String(next);
      dot.dataset.visible = String(next);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        // Jump straight to the pointer when (re)entering, instead of flying in.
        pos.x = target.x;
        pos.y = target.y;
        setVisible(true);
      }
      wake();
    };

    const onOver = (event: PointerEvent) => {
      const el = event.target instanceof Element ? event.target : null;
      if (!el) return;
      if (el.closest(TEXT_ENTRY)) return setMode("text");
      const labelled = el.closest<HTMLElement>("[data-cursor-label]");
      if (labelled) return setMode("label", labelled.dataset.cursorLabel ?? "");
      if (el.closest(INTERACTIVE)) return setMode("hover");
      setMode("default");
    };

    const onLeave = (event: PointerEvent) => {
      if (!event.relatedTarget) setVisible(false);
    };
    const onDown = () => {
      pressed = true;
      ring.dataset.pressed = "true";
      wake();
    };
    const onUp = () => {
      pressed = false;
      ring.dataset.pressed = "false";
      wake();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 4); // in 60fps frames
      last = now;
      // Frame-rate independent easing toward the pointer.
      const ease = 1 - Math.pow(1 - 0.2, dt);
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      pos.x += dx * ease;
      pos.y += dy * ease;

      // Stretch along the direction of travel (not while showing a label).
      const speed = Math.hypot(dx, dy);
      const stretch = mode === "default" || mode === "hover" ? Math.min(speed / 90, 0.5) : 0;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const press = pressed ? 0.82 : 1;

      ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${(1 + stretch) * press}, ${(1 - stretch * 0.45) * press})`;
      label.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      // Caught up: snap to the pointer (this frame drew the ring unstretched) and sleep.
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        pos.x = target.x;
        pos.y = target.y;
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (active) return;
      active = true;
      document.documentElement.classList.add("has-custom-cursor");
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.addEventListener("pointerout", onLeave, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      wake();
    };

    const stop = () => {
      if (!active) return;
      active = false;
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      cancelAnimationFrame(frame);
      frame = 0;
      setVisible(false);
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

  return (
    <div aria-hidden className="custom-cursor">
      <div ref={ringRef} className="custom-cursor-ring" data-mode="default" data-visible="false" />
      <span ref={labelRef} className="custom-cursor-label" />
      <div ref={dotRef} className="custom-cursor-dot" data-mode="default" data-visible="false" />
    </div>
  );
}
