"use client";

import { useEffect, useRef } from "react";

/**
 * Hero backdrop, "how it gets built": a field of faint UI pieces (cards, buttons, inputs,
 * navbars, images, charts…) drifts at rest. In time with the service deck
 * (components/hero/HeroServices.tsx, which marks the front card with data-active), the
 * field acts out that service's process with its own pieces:
 *
 *   apps   a page frame opens; the pieces it needs light up, fly in and snap into a
 *          layout that renders (button fills, caret blinks).
 *   agent  an agent node appears; nearby pieces gather round it as tools, and it calls
 *          them one by one (the refund waits for your approval).
 *   rag    a query is typed; a search ring spreads, the nearest pieces connect with
 *          similarity scores and line up beside it as cited chunks.
 *
 * When the deck moves on, the running process winds down and the next one starts. While
 * the deck is paused (hover, focus) the current one repeats; when the deck is hidden
 * (below 1024px) the processes take turns on their own.
 *
 * The pointer inspects: the nearest resting piece brightens and names itself. Clicking
 * empty space runs the next process there. The warm glow follows the pointer.
 *
 * One requestAnimationFrame loop draws the canvas and writes eased pointer values
 * on the hero <section> (the parent element), so React never re-renders:
 *   --hero-gx / --hero-gy  glow offset from its resting point, in px
 *   --hero-ga              glow strength, 0–1
 *   --hero-px / --hero-py  eased pointer position across the hero, -1…1
 *                          (the service deck tilts with these)
 *
 * Mouse and pen only. The loop stops while the hero is off-screen or the tab is
 * hidden. With reduced motion one still frame (the front card's finished process) is drawn.
 * Styles: "Home hero" block at the end of app/globals.css.
 */

/** Resting point of the glow, as fractions of the hero box. */
const REST = { x: 0.7, y: 0.45 };
const REST_STRENGTH = 0.45;
/** Fraction of the remaining distance covered per 60 fps frame. */
const EASE = 0.09;

type Mode = "apps" | "agent" | "rag";
const MODES: Mode[] = ["apps", "agent", "rag"];
const toMode = (value: string | undefined): Mode =>
  (MODES as string[]).includes(value ?? "") ? (value as Mode) : "apps";

type Kind =
  | "card"
  | "button"
  | "input"
  | "text"
  | "nav"
  | "image"
  | "chart"
  | "sidebar"
  | "avatar"
  | "toggle"
  | "chunk";

/** Field mix: relative weight, the minimum count (enough for any layout), resting size [w0, w1, h0, h1]. */
const KINDS: Record<Kind, { weight: number; min: number; size: [number, number, number, number]; label: string }> = {
  card: { weight: 10, min: 4, size: [84, 120, 60, 84], label: "<Card />" },
  button: { weight: 7, min: 2, size: [56, 88, 20, 24], label: "<Button />" },
  input: { weight: 7, min: 3, size: [100, 150, 22, 26], label: "<Input />" },
  text: { weight: 8, min: 3, size: [60, 110, 14, 18], label: "<Text />" },
  nav: { weight: 5, min: 2, size: [140, 200, 14, 18], label: "<Navbar />" },
  image: { weight: 5, min: 2, size: [80, 110, 54, 70], label: "<Image />" },
  chart: { weight: 3, min: 1, size: [100, 130, 64, 80], label: "<Chart />" },
  sidebar: { weight: 2, min: 1, size: [34, 44, 100, 130], label: "<Sidebar />" },
  avatar: { weight: 4, min: 1, size: [22, 26, 22, 26], label: "<Avatar />" },
  toggle: { weight: 4, min: 1, size: [32, 38, 16, 18], label: "<Switch />" },
  // Only ever a retrieved piece, never part of the resting field.
  chunk: { weight: 0, min: 0, size: [140, 160, 20, 22], label: "<Chunk />" },
};
const KIND_LIST = Object.keys(KINDS) as Kind[];

/** A slot in a layout: kind, then x, y, w, h as fractions of the frame. */
type Slot = [Kind, number, number, number, number];
type Template = { file: string; aspect: number; slots: Slot[] };

const TEMPLATES: Template[] = [
  {
    file: "app/page.tsx",
    aspect: 1.35,
    slots: [
      ["nav", 0.04, 0.05, 0.92, 0.07],
      ["text", 0.06, 0.2, 0.42, 0.14],
      ["button", 0.06, 0.42, 0.22, 0.09],
      ["image", 0.54, 0.18, 0.4, 0.36],
      ["card", 0.04, 0.62, 0.28, 0.32],
      ["card", 0.36, 0.62, 0.28, 0.32],
      ["card", 0.68, 0.62, 0.28, 0.32],
    ],
  },
  {
    file: "app/dashboard/page.tsx",
    aspect: 1.45,
    slots: [
      ["sidebar", 0.03, 0.05, 0.16, 0.9],
      ["nav", 0.23, 0.05, 0.74, 0.07],
      ["card", 0.23, 0.17, 0.23, 0.2],
      ["card", 0.485, 0.17, 0.23, 0.2],
      ["card", 0.74, 0.17, 0.23, 0.2],
      ["chart", 0.23, 0.43, 0.48, 0.5],
      ["card", 0.74, 0.43, 0.23, 0.5],
    ],
  },
  {
    file: "app/(auth)/sign-up.tsx",
    aspect: 0.58,
    slots: [
      ["nav", 0.07, 0.04, 0.86, 0.06],
      ["image", 0.07, 0.13, 0.86, 0.27],
      ["text", 0.07, 0.45, 0.7, 0.08],
      ["input", 0.07, 0.57, 0.86, 0.08],
      ["input", 0.07, 0.68, 0.86, 0.08],
      ["button", 0.07, 0.82, 0.86, 0.09],
    ],
  },
  {
    file: "app/book/page.tsx",
    aspect: 1.25,
    slots: [
      ["nav", 0.04, 0.05, 0.92, 0.07],
      ["avatar", 0.06, 0.18, 0.1, 0.12],
      ["text", 0.19, 0.19, 0.38, 0.1],
      ["card", 0.06, 0.36, 0.5, 0.57],
      ["input", 0.6, 0.36, 0.34, 0.09],
      ["input", 0.6, 0.49, 0.34, 0.09],
      ["toggle", 0.6, 0.63, 0.13, 0.07],
      ["button", 0.6, 0.82, 0.34, 0.1],
    ],
  },
];

/** Timelines, in ms from a run's start. Each run fits inside one deck card (6.5 s). */
const SELECT_DUR = 500;
const FILL_DUR = 450;
const RELEASE_DUR = 1100;
const REST_GAP = 700;

const APPS = { frameIn: 700, selectAt: 450, travelAt: 1250, travelDur: 950, stagger: 80, hold: 1900 };
const RAG = {
  file: "rag/retrieve.ts",
  query: "can contractors expense a home-office chair?",
  scores: ["0.92", "0.87", "0.81"],
  selectAt: 1100,
  selectStagger: 220,
  travelAt: 2100,
  travelDur: 800,
  stagger: 110,
  hold: 1700,
  w: 340,
  h: 150,
};
const AGENT = {
  file: "agents/support.ts",
  tools: ["shopify.get_order", "policy.search", "stripe.refund", "gmail.reply"],
  /** The call that waits for a person's approval. */
  approval: 2,
  travelAt: 250,
  travelDur: 800,
  stagger: 90,
  callAt: 1250,
  hold: 700,
  w: 300,
  h: 200,
};

type Frag = {
  kind: Kind;
  /** Home position, rotation and size; home drifts slowly, even while the piece is in a run. */
  hx: number;
  hy: number;
  hr: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  vr: number;
  /** Depth: an alpha multiplier at rest. */
  depth: number;
  /** Eased hover brightness at rest, 0–1. */
  tone: number;
  picked: boolean;
};

type Pick = {
  frag: Frag;
  index: number;
  /** The kind it becomes once it arrives. */
  kind: Kind;
  sx: number;
  sy: number;
  sr: number;
  sw: number;
  sh: number;
  tx: number;
  ty: number;
  tw: number;
  th: number;
  selectAt: number;
  travelAt: number;
  travelDur: number;
  /** Agent tool calls: call goes out, response starts back, call complete. */
  callAt: number;
  returnAt: number;
  doneAt: number;
};

type Run = {
  mode: Mode;
  /** Tall variants fit the narrow gaps beside the headline; wide ones open space. */
  tall: boolean;
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The query point (rag) or the agent (agent). */
  cx: number;
  cy: number;
  start: number;
  picks: Pick[];
  builtAt: number;
  releaseAt: number;
  end: number;
};

type Pose = { x: number; y: number; r: number; w: number; h: number; kind: Kind; k: number; sel: number; back: number };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const ember = (a: number) => `rgb(255 176 32 / ${a})`;
const paper = (a: number) => `rgb(236 226 210 / ${a})`;

/** Draw one piece centred on the origin. k: ember tone 0–1. b: "rendered" 0–1. t: seconds. */
function drawPiece(ctx: CanvasRenderingContext2D, kind: Kind, w: number, h: number, k: number, b: number, t: number) {
  // A run laid out before the canvas had a size can ask for negative sizes; roundRect throws on those.
  if (w <= 0 || h <= 0) return;
  // Light grey at rest, warming to ember as the piece is picked, hovered or built.
  const r = Math.round(206 + 49 * k);
  const g = Math.round(206 - 30 * k);
  const bl = Math.round(212 - 180 * k);
  const line = `rgb(${r} ${g} ${bl} / ${0.3 + 0.55 * k})`;
  const soft = `rgb(${r} ${g} ${bl} / ${0.22 + 0.31 * k})`;
  const fill = k > 0.02 ? ember(0.05 * k + 0.05 * b) : "rgb(206 206 212 / 0.04)";
  const x = -w / 2;
  const y = -h / 2;

  const box = (radius: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(radius, h / 2, w / 2));
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.stroke();
  };
  const bar = (bx: number, by: number, bw: number, bh: number, color = soft) => {
    if (bw <= 0) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, bh / 2);
    ctx.fill();
  };
  const pad = Math.min(8, w * 0.08);

  ctx.lineWidth = 1;
  switch (kind) {
    case "card": {
      box(6);
      bar(x + pad, y + pad + 1, w * 0.45, 3, b > 0 ? ember(0.15 + 0.6 * b * k) : soft);
      if (h > 26) bar(x + pad, y + pad + 9, w * 0.62, 2);
      if (h > 40) bar(x + pad, y + h - pad - 3, w * 0.3, 2);
      break;
    }
    case "button": {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, h / 2);
      ctx.fillStyle = b > 0 ? ember(0.05 * k + 0.6 * b) : fill;
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.stroke();
      bar(-w * 0.21, -1.25, w * 0.42, 2.5, b > 0.4 ? `rgb(13 13 15 / ${0.85 * b})` : soft);
      break;
    }
    case "input": {
      box(4);
      const len = Math.min(w * 0.32, 60);
      bar(x + pad, -1.5, len, 3);
      if (b > 0 && (t * 1.8) % 1 < 0.55) {
        ctx.strokeStyle = ember(b);
        ctx.beginPath();
        ctx.moveTo(x + pad + len + 4, -h * 0.28);
        ctx.lineTo(x + pad + len + 4, h * 0.28);
        ctx.stroke();
      }
      break;
    }
    case "text": {
      const rows = h > 26 ? 3 : 2;
      const bh = Math.max(2.5, Math.min(5, h / (rows * 2.2)));
      const gap = (h - rows * bh) / (rows - 1 || 1);
      const widths = [1, 0.72, 0.86];
      for (let i = 0; i < rows; i++) {
        bar(x, y + i * (bh + gap), w * (widths[i] ?? 0.8), bh, i === 0 ? line : soft);
      }
      break;
    }
    case "nav": {
      box(3);
      ctx.beginPath();
      ctx.arc(x + h * 0.6, 0, h * 0.22, 0, Math.PI * 2);
      ctx.strokeStyle = line;
      ctx.stroke();
      const step = w * 0.11;
      for (let i = 0; i < 3; i++) bar(x + w - pad - w * 0.12 - (i + 1) * step, -1, w * 0.07, 2);
      if (b > 0) bar(x + w - pad - w * 0.12, -h * 0.25, w * 0.12, h * 0.5, ember(0.65 * b));
      else bar(x + w - pad - w * 0.1, -1, w * 0.08, 2);
      break;
    }
    case "image": {
      box(4);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.08, y + h * 0.85);
      ctx.lineTo(x + w * 0.36, y + h * 0.45);
      ctx.lineTo(x + w * 0.55, y + h * 0.68);
      ctx.lineTo(x + w * 0.7, y + h * 0.52);
      ctx.lineTo(x + w * 0.92, y + h * 0.85);
      ctx.strokeStyle = soft;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w * 0.76, y + h * 0.28, Math.min(w, h) * 0.08, 0, Math.PI * 2);
      ctx.stroke();
      if (b > 0) {
        ctx.fillStyle = ember(0.07 * b);
        ctx.fillRect(x, y, w, h);
      }
      break;
    }
    case "chart": {
      box(4);
      const values = [0.72, 0.58, 0.64, 0.42, 0.48, 0.28, 0.34, 0.18];
      ctx.beginPath();
      values.forEach((v, i) => {
        const px = x + w * (0.08 + (0.84 * i) / (values.length - 1));
        const py = y + h * v;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = b > 0 ? ember(0.25 + 0.65 * b) : soft;
      ctx.stroke();
      if (b > 0) {
        ctx.lineTo(x + w * 0.92, y + h * 0.88);
        ctx.lineTo(x + w * 0.08, y + h * 0.88);
        ctx.closePath();
        ctx.fillStyle = ember(0.1 * b);
        ctx.fill();
      }
      bar(x + w * 0.08, y + h * 0.88, w * 0.84, 1);
      break;
    }
    case "sidebar": {
      box(4);
      ctx.beginPath();
      ctx.arc(0, y + w * 0.4, w * 0.18, 0, Math.PI * 2);
      ctx.strokeStyle = line;
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        bar(x + w * 0.22, y + h * 0.26 + i * h * 0.11, w * 0.56, 2, i === 0 && b > 0 ? ember(0.7 * b) : soft);
      }
      break;
    }
    case "avatar": {
      const rad = Math.min(w, h) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fillStyle = b > 0 ? ember(0.15 * b) : fill;
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -rad * 0.18, rad * 0.32, 0, Math.PI * 2);
      ctx.strokeStyle = soft;
      ctx.stroke();
      break;
    }
    case "toggle": {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, h / 2);
      ctx.fillStyle = b > 0 ? ember(0.55 * b) : fill;
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lerp(x + h / 2, x + w - h / 2, easeInOut(b)), 0, h * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = b > 0.5 ? `rgb(13 13 15 / 0.85)` : line;
      ctx.fill();
      break;
    }
    case "chunk": {
      // A retrieved passage: an index column, then two lines of text.
      box(4);
      ctx.strokeStyle = soft;
      ctx.beginPath();
      ctx.moveTo(x + 22, y + 3);
      ctx.lineTo(x + 22, y + h - 3);
      ctx.stroke();
      bar(x + 30, y + h * 0.3, w * 0.55, 2.5, b > 0 ? ember(0.2 + 0.5 * b) : soft);
      bar(x + 30, y + h * 0.62, w * 0.38, 2);
      break;
    }
  }
}

function overlap(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** A four-point spark, the agent's mark. */
function spark(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

export function HeroProcess() {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    const host = root?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !host || !ctx) return;
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mono = getComputedStyle(host).getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";

    let width = 0;
    let height = 0;
    let frags: Frag[] = [];
    let run: Run | null = null;
    /** Our own clock: advances only while the loop runs, so a hidden tab doesn't skip a run. */
    let clock = 0;
    let nextAt = 500;
    /** Apps templates used most recently, newest first, so the layouts take turns. */
    let recent: number[] = [];
    let lastCentre: { x: number; y: number } | null = null;
    let requested: { x: number; y: number } | null = null;
    /** The deck's front card as last seen, and the process to run next. */
    let deckMode: Mode | null = null;
    let pending: Mode | null = null;
    /** Own rotation when the deck is hidden. */
    let turn = 0;
    /** Small text and controls in the hero; a run's labels are skipped where they'd cover them. */
    let blockers: { x: number; y: number; w: number; h: number }[] = [];

    const readDeck = () => {
      const deck = host.querySelector<HTMLElement>("[data-testid='hero-services']");
      const shown = Boolean(deck && deck.offsetParent !== null);
      return {
        shown,
        mode: deck ? toMode(deck.dataset.active) : null,
        playing: shown && deck?.dataset.playing === "true",
      };
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Enough of every kind for any layout, the rest by weight.
      const count = Math.round(Math.min(64, Math.max(26, (width * height) / 21000)));
      const kinds: Kind[] = [];
      for (const kind of KIND_LIST) for (let i = 0; i < KINDS[kind].min; i++) kinds.push(kind);
      const weighted = KIND_LIST.filter((kind) => KINDS[kind].weight > 0);
      const total = weighted.reduce((sum, kind) => sum + KINDS[kind].weight, 0);
      while (kinds.length < count) {
        let roll = Math.random() * total;
        for (const kind of weighted) {
          roll -= KINDS[kind].weight;
          if (roll <= 0) {
            kinds.push(kind);
            break;
          }
        }
      }

      // Best-candidate sampling spreads the pieces evenly without a visible grid.
      frags = [];
      for (const kind of kinds) {
        let best = { x: 0, y: 0, d: -1 };
        for (let i = 0; i < 10; i++) {
          const x = rand(-20, width + 20);
          const y = rand(0, height);
          let d = Infinity;
          for (const f of frags) d = Math.min(d, Math.hypot(f.hx - x, (f.hy - y) * 1.4));
          if (d > best.d) best = { x, y, d };
        }
        const [w0, w1, h0, h1] = KINDS[kind].size;
        const w = rand(w0, w1);
        frags.push({
          kind,
          hx: best.x,
          hy: best.y,
          hr: rand(-0.45, 0.45),
          w,
          h: kind === "avatar" ? w : rand(h0, h1),
          vx: rand(-0.07, 0.07),
          vy: rand(-0.05, 0.05),
          vr: rand(-0.0005, 0.0005),
          depth: rand(0.55, 1),
          tone: 0,
          picked: false,
        });
      }
      run = null;
      nextAt = clock + 400;
    };

    /**
     * Where to put a run: the spot that covers the least of the hero's content. The headline
     * is huge and bold, so the canvas may sit behind it; small text, buttons and the deck
     * should stay clear. Returns the top-left corner and the weighted overlap.
     */
    const place = (w: number, h: number) => {
      const top = parseFloat(getComputedStyle(host).paddingTop) || 64;
      const minX = 16;
      const maxX = Math.max(minX, width - w - 16);
      const minY = top + 24;
      // Keep the whole run in the first screen, with room for the status line below it.
      const visibleH = Math.min(height, window.innerHeight - Math.max(0, host.getBoundingClientRect().top));
      const maxY = Math.max(minY, visibleH - h - 34);
      const hostRect = host.getBoundingClientRect();
      const weights: [string, number][] = [
        ["h1", 0.3],
        ["p, dl, a", 3],
        ["[data-testid='hero-services']", 3],
      ];
      const avoid = weights.flatMap(([selector, weight]) =>
        [...host.querySelectorAll<HTMLElement>(selector)]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0)
          .map((r) => ({
            x: r.left - hostRect.left - 20,
            y: r.top - hostRect.top - 20,
            w: r.width + 40,
            h: r.height + 40,
            weight,
          })),
      );
      blockers = avoid.filter((r) => r.weight >= 1).map((r) => ({ x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28 }));
      if (requested) {
        return {
          x: Math.min(maxX, Math.max(minX, requested.x - w / 2)),
          y: Math.min(maxY, Math.max(minY, requested.y - h / 2)),
          score: 0,
        };
      }
      let best = { x: minX, y: minY, score: Infinity };
      for (let i = 0; i < 90; i++) {
        const x = rand(minX, maxX);
        const y = rand(minY, maxY);
        const box = { x, y: y - 20, w, h: h + 40 };
        let score = 0;
        for (const r of avoid) score += overlap(box, r) * r.weight;
        if (lastCentre && Math.hypot(lastCentre.x - (x + w / 2), lastCentre.y - (y + h / 2)) < 260) score += 30000;
        if (score < best.score) best = { x, y, score };
      }
      return best;
    };

    /** The nearest resting piece to a point, preferring a kind, within reach if possible. */
    const nearest = (x: number, y: number, kind: Kind | null, reach: number) => {
      const passes: [boolean, number][] = kind
        ? [
            [true, reach],
            [false, reach],
            [false, Infinity],
          ]
        : [[false, Infinity]];
      for (const [sameKind, limit] of passes) {
        let best: Frag | null = null;
        let bestD = limit;
        for (const f of frags) {
          if (f.picked || (sameKind && f.kind !== kind)) continue;
          const d = Math.hypot(f.hx - x, f.hy - y);
          if (d < bestD) {
            bestD = d;
            best = f;
          }
        }
        if (best) return best;
      }
      return null;
    };

    const pickOf = (frag: Frag, index: number, fields: Partial<Pick>): Pick => {
      frag.picked = true;
      return {
        frag,
        index,
        kind: frag.kind,
        sx: frag.hx,
        sy: frag.hy,
        sr: frag.hr,
        sw: frag.w,
        sh: frag.h,
        tx: frag.hx,
        ty: frag.hy,
        tw: frag.w,
        th: frag.h,
        selectAt: 0,
        travelAt: Infinity,
        travelDur: 1,
        callAt: 0,
        returnAt: 0,
        doneAt: 0,
        ...fields,
      };
    };

    const frameSize = (tpl: Template, scale: number) => {
      const base = Math.min(235, Math.max(150, height * 0.25)) * scale;
      let h = tpl.aspect < 1 ? base * 1.4 : base;
      let w = h * tpl.aspect;
      if (w > width - 32) {
        w = width - 32;
        h = w / tpl.aspect;
      }
      return { w, h };
    };

    const startApps = (at: number): Run => {
      // Try every template at a few sizes and keep the one that covers the least content,
      // nudged toward templates that haven't been shown lately.
      let choice = { index: 0, x: 0, y: 0, w: 0, h: 0, cost: Infinity };
      TEMPLATES.forEach((tpl, index) => {
        const age = recent.indexOf(index);
        const penalty = age === 0 ? 0.45 : age === 1 ? 0.2 : 0;
        for (const scale of requested ? [1] : [1, 0.85, 0.72]) {
          const { w, h } = frameSize(tpl, scale);
          const spot = place(w, h);
          const cost = spot.score / (w * h) + penalty + (1 - scale) * 0.8 + Math.random() * 0.05;
          if (cost < choice.cost) choice = { index, x: spot.x, y: spot.y, w, h, cost };
        }
      });
      recent = [choice.index, ...recent.filter((i) => i !== choice.index)];
      const tpl = TEMPLATES[choice.index] ?? TEMPLATES[0]!;
      const { x, y, w, h } = choice;
      // Pieces come from nearby; a far slot is filled by a near piece that changes shape on the way.
      const reach = Math.max(320, Math.hypot(w, h) * 1.1);
      const picks: Pick[] = [];
      tpl.slots.forEach(([kind, sx, sy, sw, sh]) => {
        let tw = sw * w;
        let th = sh * h;
        if (kind === "avatar") tw = th = Math.min(tw, th);
        const tx = x + sx * w + tw / 2;
        const ty = y + sy * h + th / 2;
        const frag = nearest(tx, ty, kind, reach);
        if (!frag) return;
        const i = picks.length;
        picks.push(
          pickOf(frag, i, {
            kind,
            tx,
            ty,
            tw,
            th,
            selectAt: APPS.selectAt + i * APPS.stagger,
            travelAt: APPS.travelAt + i * APPS.stagger,
            travelDur: APPS.travelDur,
          }),
        );
      });
      const builtAt = APPS.travelAt + APPS.travelDur + APPS.stagger * Math.max(0, picks.length - 1);
      const releaseAt = builtAt + APPS.hold;
      return {
        mode: "apps",
        tall: false,
        file: tpl.file,
        x,
        y,
        w,
        h,
        cx: x + w / 2,
        cy: y + h / 2,
        start: at,
        picks,
        builtAt,
        releaseAt,
        end: releaseAt + RELEASE_DUR + 40 * picks.length,
      };
    };

    /** The wide or the tall box, whichever covers less of the hero's content. */
    const shape = (wide: { w: number; h: number }, tall: { w: number; h: number }) => {
      const a = place(Math.min(wide.w, width - 32), wide.h);
      const b = place(tall.w, tall.h);
      const costA = a.score / (wide.w * wide.h);
      const costB = b.score / (tall.w * tall.h) + 0.04;
      return costB < costA
        ? { tall: true, x: b.x, y: b.y, w: tall.w, h: tall.h }
        : { tall: false, x: a.x, y: a.y, w: Math.min(wide.w, width - 32), h: wide.h };
    };

    const startRag = (at: number): Run => {
      const { tall, x, y, w, h } = shape({ w: RAG.w, h: RAG.h }, { w: 200, h: 236 });
      // Wide: query on the left, chunks listed to its right. Tall: query on top, chunks below.
      const cx = x + 18;
      const cy = tall ? y + 62 : y + h * 0.62;
      const listX = tall ? x + 12 : x + Math.min(150, w * 0.42);
      const tw = tall ? w - 24 - 34 : Math.max(90, x + w - 44 - listX);
      const picks: Pick[] = [];
      for (let i = 0; i < RAG.scores.length; i++) {
        const frag = nearest(cx, cy, null, Infinity);
        if (!frag) break;
        picks.push(
          pickOf(frag, i, {
            kind: "chunk",
            tx: listX + tw / 2,
            ty: tall ? y + 98 + i * 42 + 11 : y + 42 + i * 33 + 11,
            tw,
            th: 22,
            selectAt: RAG.selectAt + i * RAG.selectStagger,
            travelAt: RAG.travelAt + i * RAG.stagger,
            travelDur: RAG.travelDur,
          }),
        );
      }
      const builtAt = RAG.travelAt + RAG.travelDur + RAG.stagger * Math.max(0, picks.length - 1);
      const releaseAt = builtAt + RAG.hold;
      return {
        mode: "rag",
        tall,
        file: RAG.file,
        x,
        y,
        w,
        h,
        cx,
        cy,
        start: at,
        picks,
        builtAt,
        releaseAt,
        end: releaseAt + RELEASE_DUR + 40 * picks.length,
      };
    };

    const startAgent = (at: number): Run => {
      const { tall, x, y, w, h } = shape({ w: AGENT.w, h: AGENT.h }, { w: 220, h: 252 });
      // Wide: the agent in the middle, tools at the corners. Tall: the agent on top, tools in a column.
      const cx = tall ? x + 30 : x + w / 2;
      const cy = tall ? y + 40 : y + h / 2;
      const dx = w / 2 - 58;
      const dy = h / 2 - 50;
      // Tool slots in call order.
      const slots: (readonly [number, number])[] = tall
        ? [0, 1, 2, 3].map((i) => [cx, y + 94 + i * 44] as const)
        : [
            [cx - dx, cy - dy],
            [cx + dx, cy - dy],
            [cx + dx, cy + dy],
            [cx - dx, cy + dy],
          ];
      const chosen: Frag[] = [];
      for (let i = 0; i < slots.length; i++) {
        const frag = nearest(cx, cy, null, Infinity);
        if (!frag) break;
        frag.picked = true;
        chosen.push(frag);
      }
      // Hand each slot the piece on the same side (or the same height), so paths don't cross.
      const angle = (px: number, py: number) => Math.atan2(py - cy, px - cx);
      chosen.sort((a, b) => (tall ? a.hy - b.hy : angle(a.hx, a.hy) - angle(b.hx, b.hy)));
      const picks: Pick[] = [];
      let callAt = AGENT.callAt;
      chosen.forEach((frag, i) => {
        const [tx, ty] = slots[i]!;
        const waits = i === AGENT.approval;
        let tw = Math.min(frag.w, tall ? 48 : 96);
        let th = Math.min(frag.h, tall ? 28 : 48);
        if (frag.kind === "avatar") tw = th = Math.min(tw, th);
        const returnAt = callAt + (waits ? 750 : 350);
        picks.push(
          pickOf(frag, i, {
            tx,
            ty,
            tw,
            th,
            selectAt: callAt + 250,
            travelAt: AGENT.travelAt + i * AGENT.stagger,
            travelDur: AGENT.travelDur,
            callAt,
            returnAt,
            doneAt: returnAt + 300,
          }),
        );
        callAt = returnAt + 500;
      });
      const builtAt = picks.at(-1)?.doneAt ?? AGENT.callAt;
      const releaseAt = builtAt + AGENT.hold;
      return {
        mode: "agent",
        tall,
        file: AGENT.file,
        x,
        y,
        w,
        h,
        cx,
        cy,
        start: at,
        picks,
        builtAt,
        releaseAt,
        end: releaseAt + RELEASE_DUR + 40 * picks.length,
      };
    };

    const startRun = (mode: Mode, at: number) => {
      run = mode === "rag" ? startRag(at) : mode === "agent" ? startAgent(at) : startApps(at);
      requested = null;
      lastCentre = { x: run.x + run.w / 2, y: run.y + run.h / 2 };
    };

    /** Release the run's pieces now, if it hasn't started letting go yet. */
    const windDown = () => {
      if (!run) return;
      const e = clock - run.start;
      if (e < run.releaseAt) run.start = clock - run.releaseAt;
    };

    /** Mono label, kept inside the canvas. */
    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      align: "left" | "center" | "right" = "left",
      guard = true,
    ) => {
      ctx.font = `500 10px ${mono}`;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      const tw = ctx.measureText(text).width;
      let left = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
      left = Math.max(6, Math.min(width - tw - 6, left));
      // Never print over the hero's own small text or controls.
      if (guard && blockers.some((r) => overlap({ x: left, y: y - 9, w: tw, h: 12 }, r) > 0)) return;
      ctx.fillStyle = color;
      ctx.fillText(text, left, y);
    };

    const pose = (r: Run, p: Pick, e: number): Pose => {
      const f = p.frag;
      const sel = easeOut(clamp01((e - p.selectAt) / SELECT_DUR));
      const travel = easeInOut(clamp01((e - p.travelAt) / p.travelDur));
      const back = easeInOut(clamp01((e - r.releaseAt - p.index * 40) / RELEASE_DUR));
      const moving = back > 0;
      // Agent tools glow faintly on their way in, then fully once called.
      const base = r.mode === "agent" ? 0.3 * travel : 0;
      return {
        x: moving ? lerp(p.tx, f.hx, back) : lerp(p.sx, p.tx, travel),
        y: moving ? lerp(p.ty, f.hy, back) : lerp(p.sy, p.ty, travel),
        r: moving ? lerp(0, f.hr, back) : lerp(p.sr, 0, travel),
        w: moving ? lerp(p.tw, f.w, back) : lerp(p.sw, p.tw, travel),
        h: moving ? lerp(p.th, f.h, back) : lerp(p.sh, p.th, travel),
        kind: back > 0.5 ? f.kind : travel > 0.5 ? p.kind : f.kind,
        k: Math.max(sel, base) * (1 - back),
        sel,
        back,
      };
    };

    const drawPick = (p: Pick, at: Pose, b: number, alpha: number, t: number) => {
      ctx.save();
      ctx.globalAlpha = lerp(p.frag.depth, alpha, at.k);
      ctx.translate(at.x, at.y);
      ctx.rotate(at.r);
      drawPiece(ctx, at.kind, at.w, at.h, at.k, b, t);
      ctx.restore();
    };

    /**
     * The window every process runs in: dark, so the hero text over it stays readable.
     * Dashed while work is in progress, solid once it's done. File name above, status below.
     */
    const drawFrame = (r: Run, e: number, dim: boolean, built: number, header: string, status: string) => {
      const out = easeOut(clamp01((e - r.releaseAt) / 700));
      const frameA = easeOut(clamp01(e / APPS.frameIn)) * (1 - out);
      if (frameA <= 0) return;
      {
        ctx.save();
        ctx.globalAlpha = frameA * (dim ? 0.4 : 1);
        const s = lerp(0.97, 1, easeOut(clamp01(e / APPS.frameIn)));
        ctx.translate(r.cx, r.cy);
        ctx.scale(s, s);
        ctx.translate(-r.cx, -r.cy);
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 10);
        ctx.fillStyle = `rgb(13 13 15 / ${0.72 + 0.1 * built})`;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.setLineDash(built > 0 ? [] : [3, 5]);
        ctx.strokeStyle = ember(0.3 - 0.12 * built);
        ctx.stroke();
        ctx.setLineDash([]);
        const c = 9;
        ctx.strokeStyle = ember(0.75);
        ctx.beginPath();
        for (const [cx, cy, dx, dy] of [
          [r.x, r.y, 1, 1],
          [r.x + r.w, r.y, -1, 1],
          [r.x, r.y + r.h, 1, -1],
          [r.x + r.w, r.y + r.h, -1, -1],
        ] as const) {
          ctx.moveTo(cx, cy + c * dy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + c * dx, cy);
        }
        ctx.stroke();
        if (!dim) {
          label(header, r.x + 2, r.y - 9, paper(0.55));
          label(status, r.x + 2, r.y + r.h + 17, ember(0.6 + 0.3 * built));
        }
        ctx.restore();
      }
    };

    const renderApps = (r: Run, e: number, dim: boolean, t: number) => {
      const out = easeOut(clamp01((e - r.releaseAt) / 700));
      const built = clamp01((e - r.builtAt) / FILL_DUR) * (1 - out);
      const a = dim ? 0.4 : 1;
      const status =
        e < APPS.travelAt ? "● composing" : e < r.builtAt ? "● rendering" : `● rendered · ${r.picks.length} components`;
      drawFrame(r, e, dim, built, r.file, status);

      // Selection: lines reach from each chosen piece to its slot, with a ghost of the slot.
      for (const p of r.picks) {
        const sel = easeOut(clamp01((e - p.selectAt) / SELECT_DUR));
        const travel = clamp01((e - p.travelAt) / p.travelDur);
        const la = sel * (1 - travel) * a;
        if (la <= 0.01) continue;
        ctx.lineWidth = 1;
        ctx.strokeStyle = ember(0.42 * la);
        ctx.beginPath();
        ctx.moveTo(lerp(p.sx, p.tx, easeInOut(travel)), lerp(p.sy, p.ty, easeInOut(travel)));
        ctx.lineTo(lerp(p.sx, p.tx, sel), lerp(p.sy, p.ty, sel));
        ctx.stroke();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = ember(0.35 * la);
        ctx.beginPath();
        ctx.roundRect(p.tx - p.tw / 2, p.ty - p.th / 2, p.tw, p.th, 4);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (const p of r.picks) drawPick(p, pose(r, p, e), built, a, t);
    };

    const renderRag = (r: Run, e: number, dim: boolean, t: number) => {
      const a = dim ? 0.4 : 1;
      const out = easeOut(clamp01((e - r.releaseAt) / 700));
      const inA = easeOut(clamp01(e / 450)) * (1 - out);
      const answered = clamp01((e - r.builtAt) / FILL_DUR) * (1 - out);
      const poses = r.picks.map((p) => pose(r, p, e));
      const status =
        e < RAG.selectAt ? "● embedding query" : e < r.builtAt ? "● retrieving · top 3" : "● answered · cites [1] [2] [3]";
      drawFrame(r, e, dim, answered, `${r.file} · 12,480 chunks`, status);

      // The search ring spreads from the query.
      const ring = clamp01((e - 500) / 1100);
      if (ring > 0 && ring < 1) {
        ctx.strokeStyle = ember(0.35 * (1 - ring) * a);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(r.cx, r.cy, 20 + easeOut(ring) * 300, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Query → chunk lines, drawn out as each match is found.
      r.picks.forEach((p, i) => {
        const at = poses[i]!;
        if (at.sel <= 0.01) return;
        const ex = at.x - (at.w / 2) * clamp01((e - p.travelAt) / p.travelDur);
        ctx.strokeStyle = ember(0.45 * at.sel * (1 - at.back) * a);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(r.cx, r.cy);
        ctx.lineTo(lerp(r.cx, ex, at.sel), lerp(r.cy, at.y, at.sel));
        ctx.stroke();
      });

      r.picks.forEach((p, i) => drawPick(p, poses[i]!, answered, a, t));

      // The query point: a dot with a slow pulse.
      if (inA > 0) {
        ctx.save();
        ctx.globalAlpha = inA * a;
        const pulse = (t * 0.9) % 1;
        ctx.strokeStyle = ember(0.5 * (1 - pulse));
        ctx.beginPath();
        ctx.arc(r.cx, r.cy, 6 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = ember(0.95);
        ctx.beginPath();
        ctx.arc(r.cx, r.cy, 4, 0, Math.PI * 2);
        ctx.fill();
        if (!dim) {
          const typed = RAG.query.slice(0, Math.round(clamp01((e - 150) / 900) * RAG.query.length));
          const caret = e < 1200 && (t * 2) % 1 < 0.5 ? "▍" : "";
          if (r.tall) {
            // Wrap after "expense".
            const cut = RAG.query.indexOf(" a home");
            label(`› ${typed.slice(0, cut)}${typed.length <= cut ? caret : ""}`, r.x + 12, r.y + 22, paper(0.75), "left", false);
            if (typed.length > cut) label(`  ${typed.slice(cut + 1)}${caret}`, r.x + 12, r.y + 36, paper(0.75), "left", false);
          } else {
            label(`› ${typed}${caret}`, r.x + 12, r.y + 20, paper(0.75), "left", false);
          }
        }
        ctx.restore();
      }

      // Scores beside each match, then index numbers once they're chunks.
      if (!dim) {
        r.picks.forEach((p, i) => {
          const at = poses[i]!;
          const la = at.sel * (1 - at.back);
          if (la <= 0.02) return;
          label(RAG.scores[i] ?? "", at.x + at.w / 2 + 8, at.y + 3.5, ember(0.85 * la), "left", false);
          if (at.kind === "chunk") label(`${i + 1}`, at.x - at.w / 2 + 8, at.y + 3.5, ember(0.8 * la), "left", false);
        });
      }
    };

    const renderAgent = (r: Run, e: number, dim: boolean, t: number) => {
      const a = dim ? 0.4 : 1;
      const out = easeOut(clamp01((e - r.releaseAt) / 700));
      const inA = easeOut(clamp01(e / 450)) * (1 - out);
      const poses = r.picks.map((p) => pose(r, p, e));
      const active = r.picks.find((p) => e >= p.callAt && e < p.doneAt);
      let status = "● planning · 4 tools";
      if (e >= r.builtAt) status = `● done · ${r.picks.length} tool calls`;
      else if (active) {
        const name = AGENT.tools[active.index] ?? "tool";
        const waiting = active.index === AGENT.approval && e >= active.callAt + 300 && e < active.returnAt;
        status = waiting ? "⏸ waiting for your approval" : `● calling ${name}`;
      } else if (e >= AGENT.callAt) status = "● thinking";
      drawFrame(r, e, dim, clamp01((e - r.builtAt) / FILL_DUR) * (1 - out), r.file, status);

      // Agent → tool lines: faint while the tools gather, lit once called.
      r.picks.forEach((p, i) => {
        const at = poses[i]!;
        const called = clamp01((e - p.callAt) / 250);
        const la = (0.12 * inA + 0.38 * called) * (1 - at.back) * a;
        if (la <= 0.01) return;
        ctx.strokeStyle = called > 0 ? ember(la) : paper(la);
        ctx.setLineDash(called > 0 ? [] : [2, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(r.cx, r.cy);
        ctx.lineTo(at.x, at.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // The call travels out, then the response travels back.
        const outP = clamp01((e - p.callAt) / 300);
        const backP = clamp01((e - p.returnAt) / 300);
        const dot = (q: number) => {
          ctx.fillStyle = ember(0.95 * a);
          ctx.beginPath();
          ctx.arc(lerp(r.cx, at.x, q), lerp(r.cy, at.y, q), 2.6, 0, Math.PI * 2);
          ctx.fill();
        };
        if (outP > 0 && outP < 1) dot(easeInOut(outP));
        if (backP > 0 && backP < 1) dot(1 - easeInOut(backP));
      });

      r.picks.forEach((p, i) => {
        const done = clamp01((e - p.doneAt) / FILL_DUR) * (1 - out);
        drawPick(p, poses[i]!, done, a, t);
      });

      // The agent node.
      if (inA > 0) {
        ctx.save();
        ctx.globalAlpha = inA * a;
        if (active) {
          const pulse = (t * 1.2) % 1;
          ctx.strokeStyle = ember(0.45 * (1 - pulse));
          ctx.beginPath();
          ctx.arc(r.cx, r.cy, 17 + pulse * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "rgb(13 13 15 / 0.9)";
        ctx.strokeStyle = ember(0.85);
        ctx.beginPath();
        ctx.arc(r.cx, r.cy, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        spark(ctx, r.cx, r.cy, 7);
        ctx.fillStyle = ember(0.95);
        ctx.fill();
        if (!dim) {
          if (r.tall) label("support-agent", r.cx + 26, r.cy + 3.5, paper(0.6), "left", false);
          else label("support-agent", r.cx, r.cy - 26, paper(0.6), "center", false);
        }
        ctx.restore();
      }

      // Tool names under each tool once it's called; a tick when it answers.
      if (!dim) {
        r.picks.forEach((p, i) => {
          const at = poses[i]!;
          const la = clamp01((e - p.callAt) / 250) * (1 - at.back);
          if (la <= 0.02) return;
          const name = AGENT.tools[i] ?? "tool";
          const waiting = i === AGENT.approval && e >= p.callAt + 300 && e < p.returnAt;
          const text = e >= p.doneAt ? `✓ ${name}` : waiting ? (t * 2) % 1 < 0.6 ? "⏸ approve?" : "" : name;
          if (!text) return;
          if (r.tall) label(text, r.x + 66, at.y + 3.5, ember(0.85 * la), "left", false);
          else label(text, at.x, at.y + at.h / 2 + 14, ember(0.85 * la), "center", false);
        });
      }
    };

    const render = (hover: Frag | null) => {
      ctx.clearRect(0, 0, width, height);
      const t = clock / 1000;

      for (const f of frags) {
        if (f.picked) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.depth + f.tone);
        ctx.translate(f.hx, f.hy);
        ctx.rotate(f.hr * (1 - f.tone * 0.4));
        drawPiece(ctx, f.kind, f.w, f.h, f.tone * 0.55, 0, t);
        ctx.restore();
      }

      if (run) {
        // Small screens have no free space beside the text, so runs stay quiet there.
        const dim = width < 768;
        const e = clock - run.start;
        if (run.mode === "rag") renderRag(run, e, dim, t);
        else if (run.mode === "agent") renderAgent(run, e, dim, t);
        else renderApps(run, e, dim, t);
      }

      // Inspect: the piece under the pointer names itself.
      if (hover) {
        const reach = Math.abs(Math.sin(hover.hr)) * hover.w * 0.5 + Math.abs(Math.cos(hover.hr)) * hover.h * 0.5;
        label(KINDS[hover.kind].label, hover.hx, hover.hy - reach - 8, `rgb(255 196 96 / ${0.8 * hover.tone})`, "center", false);
      }
    };

    const current = { x: 0, y: 0, a: REST_STRENGTH, px: 0, py: 0 };

    const drawStill = () => {
      clock = 0;
      run = null;
      for (const f of frags) {
        f.picked = false;
        f.tone = 0;
      }
      startRun(readDeck().mode ?? "apps", 0);
      if (run) clock = (run as Run).builtAt + FILL_DUR;
      render(null);
    };

    let detach: (() => void) | null = null;

    const attach = () => {
      root.dataset.state = "idle";
      let frame = 0;
      let last = 0;
      let pointer: { x: number; y: number } | null = null;

      const tick = (now: number) => {
        const rect = host.getBoundingClientRect();
        const local = pointer ? { x: pointer.x - rect.left, y: pointer.y - rect.top } : null;
        const target = local
          ? {
              x: local.x - rect.width * REST.x,
              y: local.y - rect.height * REST.y,
              a: 1,
              px: (local.x / rect.width) * 2 - 1,
              py: (local.y / rect.height) * 2 - 1,
            }
          : { x: 0, y: 0, a: REST_STRENGTH, px: 0, py: 0 };

        // Frame-rate independent easing; the first frame after a pause uses one 60 fps step.
        const dt = last ? Math.min(now - last, 64) : 16.7;
        last = now;
        clock += dt;
        const scale = dt / 16.7;
        const k = 1 - Math.pow(1 - EASE, scale);
        for (const key of ["x", "y", "a", "px", "py"] as const) {
          const delta = target[key] - current[key];
          const epsilon = key === "x" || key === "y" ? 0.25 : 0.001;
          current[key] = Math.abs(delta) > epsilon ? current[key] + delta * k : target[key];
        }
        const style = host.style;
        style.setProperty("--hero-gx", `${current.x.toFixed(1)}px`);
        style.setProperty("--hero-gy", `${current.y.toFixed(1)}px`);
        style.setProperty("--hero-ga", current.a.toFixed(3));
        style.setProperty("--hero-px", Math.max(-1, Math.min(1, current.px)).toFixed(3));
        style.setProperty("--hero-py", Math.max(-1, Math.min(1, current.py)).toFixed(3));

        // Drift the field, wrapping at the edges.
        for (const f of frags) {
          f.hx += f.vx * scale;
          f.hy += f.vy * scale;
          f.hr += f.vr * scale;
          if (f.hx < -110) f.hx = width + 110;
          else if (f.hx > width + 110) f.hx = -110;
          if (f.hy < -90) f.hy = height + 90;
          else if (f.hy > height + 90) f.hy = -90;
        }

        // Follow the deck: a new front card winds the current run down and queues its own.
        const deck = readDeck();
        if (deck.shown && deck.mode && deck.mode !== deckMode) {
          deckMode = deck.mode;
          pending = deck.mode;
          if (run) windDown();
          else nextAt = Math.min(nextAt, clock + 250);
        }

        if (run && clock - run.start > run.end) {
          for (const p of run.picks) p.frag.picked = false;
          run = null;
          // While the deck is playing, wait for it to move on; otherwise loop.
          const wait = deck.shown && deck.playing && !pending && !requested;
          nextAt = wait ? Infinity : clock + (pending || requested ? 250 : REST_GAP);
        }
        if (!run && clock >= nextAt) {
          let mode: Mode;
          if (pending) mode = pending;
          else if (deck.shown) mode = deck.mode ?? "apps";
          else mode = MODES[turn++ % MODES.length] ?? "apps";
          pending = null;
          startRun(mode, clock);
        }
        // A paused deck that starts playing again picks up where it is.
        if (!run && nextAt === Infinity && !(deck.shown && deck.playing)) nextAt = clock + REST_GAP;

        // Inspect the nearest resting piece within reach of the pointer.
        let hover: Frag | null = null;
        if (local) {
          let bestD = 90;
          for (const f of frags) {
            if (f.picked) continue;
            const d = Math.hypot(f.hx - local.x, f.hy - local.y);
            if (d < bestD) {
              bestD = d;
              hover = f;
            }
          }
        }
        for (const f of frags) f.tone += ((f === hover ? 1 : 0) - f.tone) * k * 1.4;
        const shown =
          hover ?? frags.reduce<Frag | null>((top, f) => (!f.picked && f.tone > (top?.tone ?? 0.05) ? f : top), null);

        render(shown);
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
      // Clicking empty hero space runs the next process there; a finished one makes way at once.
      const onDown = (event: PointerEvent) => {
        if ((event.target as Element | null)?.closest("a, button, input, textarea, [role='tab'], [role='group']")) return;
        const rect = host.getBoundingClientRect();
        requested = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        if (!run) nextAt = clock;
        else if (clock - run.start >= run.builtAt) windDown();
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
        drawStill();
        root.dataset.state = "static";
        return;
      }
      if (visible && !document.hidden) detach = attach();
      else root.dataset.state = "paused";
    };

    let lastSize = "";
    const resizeObserver = new ResizeObserver(() => {
      // Only rebuild the field when the hero's size actually changes.
      const rect = host.getBoundingClientRect();
      const size = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
      if (size === lastSize) return;
      lastSize = size;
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
