"use client";

import { useEffect, useRef } from "react";

/**
 * Hero backdrop, "ember currents": about a thousand fine particles stream along a
 * slowly shifting flow field and leave fading trails, like smoke or iron filings.
 * It is always moving. The pointer is a vortex: currents swirl around it and glow
 * ember; a click blows a burst outward. With no pointer, a gentle eddy wanders.
 *
 * One requestAnimationFrame loop draws the canvas and writes eased pointer values
 * on the hero <section> (the parent element), so React never re-renders:
 *   --hero-gx / --hero-gy  vortex offset from its resting point, in px
 *   --hero-ga              vortex strength, 0–1
 *   --hero-px / --hero-py  eased pointer position across the hero, -1…1
 *                          (the service deck tilts with these)
 *
 * Mouse and pen only; touch sees the currents. The loop stops while the hero is
 * off-screen or the tab is hidden. With reduced motion one still frame is drawn.
 * Styles: "Home hero" block at the end of app/globals.css.
 */

/** Resting point of the vortex, as fractions of the hero box. */
const REST = { x: 0.7, y: 0.45 };
const REST_STRENGTH = 0.45;
/** Fraction of the remaining distance covered per 60 fps frame. */
const EASE = 0.09;
/** Vortex radius and swirl speed. */
const VORTEX_R = 230;
const SWIRL = 3.4;
/** How much of the trail fades each frame (higher = shorter trails). */
const FADE = 0.085;

type Particle = {
  x: number;
  y: number;
  /** Burst velocity from clicks, decays each frame. */
  bx: number;
  by: number;
  life: number;
  speed: number;
  /** 0 = warm paper, 1 = ember. */
  tone: 0 | 1;
};

/** Smooth, slowly evolving flow direction at a point (layered sines, no noise library). */
function flowAngle(x: number, y: number, t: number) {
  return (
    (Math.sin(x * 0.0021 + t * 0.11) + Math.sin(y * 0.0029 - t * 0.08) + Math.sin((x + y) * 0.0012 + t * 0.05 + 1.7)) *
      Math.PI *
      0.55 -
    0.35
  );
}

export function HeroBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    const host = root?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !host || !ctx) return;
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const spawn = (p: Particle) => {
      p.x = Math.random() * width;
      p.y = Math.random() * height;
      p.bx = 0;
      p.by = 0;
      p.life = 120 + Math.random() * 260;
      return p;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(1100, Math.max(320, (width * height) / 1400)));
      particles = Array.from({ length: count }, () =>
        spawn({
          x: 0,
          y: 0,
          bx: 0,
          by: 0,
          life: 0,
          speed: 0.5 + Math.random() * 0.9,
          tone: Math.random() < 0.32 ? 1 : 0,
        }),
      );
      // Stagger lifetimes so particles don't all respawn together.
      for (const p of particles) p.life = Math.random() * 380;
    };

    const current = { x: 0, y: 0, a: REST_STRENGTH, px: 0, py: 0 };
    /** 1 while the pointer is in the hero, easing to 0 when it leaves (idle wander). */
    let engaged = 0;
    let frameCount = 0;

    /** Advance every particle one step and draw its segment. */
    const step = (time: number, scale: number, vortex: boolean) => {
      const t = time * 0.001;
      const wander = 1 - engaged;
      const fx = width * REST.x + current.x + wander * Math.sin(t * 0.21) * width * 0.18;
      const fy = height * REST.y + current.y + wander * Math.sin(t * 0.29 + 1.3) * height * 0.22;
      const strength = vortex ? current.a : 0;

      const paper = new Path2D();
      const ember = new Path2D();
      const hot = new Path2D();

      for (const p of particles) {
        if (p.life-- <= 0 || p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
          spawn(p);
          continue;
        }
        const angle = flowAngle(p.x, p.y, t);
        let vx = Math.cos(angle) * p.speed + p.bx;
        let vy = Math.sin(angle) * p.speed + p.by;
        p.bx *= 0.93;
        p.by *= 0.93;

        let heat = 0;
        if (strength > 0) {
          const dx = p.x - fx;
          const dy = p.y - fy;
          const d = Math.hypot(dx, dy) || 1;
          if (d < VORTEX_R) {
            const f = (1 - d / VORTEX_R) ** 2 * strength;
            vx += (-dy / d) * f * SWIRL - (dx / d) * f * 0.7;
            vy += (dx / d) * f * SWIRL - (dy / d) * f * 0.7;
            heat = f;
          }
        }

        const nx = p.x + vx * scale;
        const ny = p.y + vy * scale;
        const path = heat > 0.12 ? hot : p.tone ? ember : paper;
        path.moveTo(p.x, p.y);
        path.lineTo(nx, ny);
        p.x = nx;
        p.y = ny;
      }

      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgb(236 226 210 / 0.22)";
      ctx.stroke(paper);
      ctx.strokeStyle = "rgb(255 176 32 / 0.36)";
      ctx.stroke(ember);
      ctx.strokeStyle = "rgb(255 196 96 / 0.85)";
      ctx.stroke(hot);
    };

    /** Fade existing trails toward transparent, keeping the hero's own background visible. */
    const fade = (amount: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgb(0 0 0 / ${amount})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    };

    /** A still frame: let the currents draw streaks for a moment, without trails fading. */
    const drawStill = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < 26; i++) step(0, 1, false);
    };

    let detach: (() => void) | null = null;

    const attach = () => {
      root.dataset.state = "idle";
      let frame = 0;
      let last = 0;
      let pointer: { x: number; y: number } | null = null;

      const tick = (now: number) => {
        const rect = host.getBoundingClientRect();
        const target = pointer
          ? {
              x: pointer.x - rect.left - rect.width * REST.x,
              y: pointer.y - rect.top - rect.height * REST.y,
              a: 1,
              px: ((pointer.x - rect.left) / rect.width) * 2 - 1,
              py: ((pointer.y - rect.top) / rect.height) * 2 - 1,
            }
          : { x: 0, y: 0, a: REST_STRENGTH, px: 0, py: 0 };

        // Frame-rate independent easing; the first frame after a pause uses one 60 fps step.
        const dt = last ? Math.min(now - last, 64) : 16.7;
        last = now;
        const scale = dt / 16.7;
        const k = 1 - Math.pow(1 - EASE, scale);
        for (const key of ["x", "y", "a", "px", "py"] as const) {
          const delta = target[key] - current[key];
          const epsilon = key === "x" || key === "y" ? 0.25 : 0.001;
          current[key] = Math.abs(delta) > epsilon ? current[key] + delta * k : target[key];
        }
        engaged += ((pointer ? 1 : 0) - engaged) * k * 0.6;

        const style = host.style;
        style.setProperty("--hero-gx", `${current.x.toFixed(1)}px`);
        style.setProperty("--hero-gy", `${current.y.toFixed(1)}px`);
        style.setProperty("--hero-ga", current.a.toFixed(3));
        style.setProperty("--hero-px", Math.max(-1, Math.min(1, current.px)).toFixed(3));
        style.setProperty("--hero-py", Math.max(-1, Math.min(1, current.py)).toFixed(3));

        // Every few frames a stronger fade clears the faint residue 8-bit alpha leaves behind.
        fade(++frameCount % 8 === 0 ? 0.3 : FADE * Math.min(scale, 2));
        step(now, scale, true);
        frame = requestAnimationFrame(tick);
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        pointer = { x: event.clientX, y: event.clientY };
        root.dataset.state = "active";
      };
      const onLeave = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        pointer = null;
        root.dataset.state = "idle";
      };
      const onDown = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        for (const p of particles) {
          const dx = p.x - x;
          const dy = p.y - y;
          const d = Math.hypot(dx, dy) || 1;
          const kick = Math.max(0, 1 - d / 320) * 7;
          p.bx += (dx / d) * kick;
          p.by += (dy / d) * kick;
        }
      };

      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave, { passive: true });
      host.addEventListener("pointerdown", onDown, { passive: true });
      frame = requestAnimationFrame(tick);

      return () => {
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        host.removeEventListener("pointerdown", onDown);
        cancelAnimationFrame(frame);
        for (const name of ["--hero-gx", "--hero-gy", "--hero-ga", "--hero-px", "--hero-py"]) {
          host.style.removeProperty(name);
        }
        root.dataset.state = "paused";
      };
    };

    let visible = false;
    const sync = () => {
      detach?.();
      detach = null;
      if (reducedQuery.matches) {
        Object.assign(current, { x: 0, y: 0, a: REST_STRENGTH, px: 0, py: 0 });
        engaged = 0;
        drawStill();
        root.dataset.state = "static";
        return;
      }
      if (visible && !document.hidden) detach = attach();
      else root.dataset.state = "paused";
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      // The running loop redraws on its own; a still frame needs a redraw after a resize.
      if (!detach) drawStill();
    });
    resizeObserver.observe(host);
    resize();

    const observer = new IntersectionObserver(([entry]) => {
      const next = Boolean(entry?.isIntersecting);
      if (next === visible) return;
      visible = next;
      sync();
    });
    observer.observe(host);
    reducedQuery.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      reducedQuery.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      detach?.();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden data-testid="hero-background" data-state="static" className="hero-bg">
      <div className="hero-bg__glow" />
      <canvas ref={canvasRef} className="hero-bg__field" />
    </div>
  );
}
