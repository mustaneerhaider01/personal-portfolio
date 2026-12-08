import type { CSSProperties, ComponentType } from "react";

import type { ServiceIcon } from "@/lib/site";

/**
 * Small illustrated scenes for the hero service deck (components/hero/HeroServices.tsx).
 * Each one is a believable moment from a real product rather than a diagram:
 *   Apps   a delivery app: live dispatch map on the web, order tracking on the phone
 *   Agent  a support agent refunding a damaged order, pausing for your approval
 *   RAG    an HR assistant searching the company's documents and citing them
 * Decorative: the deck hides them from assistive tech and describes each in text.
 * Elements are styled in their finished state; the hs-* classes play a one-shot
 * build-up whenever the card comes to the front, plus a few ambient loops (see the
 * "Home hero" block in app/globals.css). Reduced motion skips all of it.
 */

const d = (seconds: number): CSSProperties => ({ "--d": `${seconds}s` });

/* ------------------------------------------------------------------ */
/* Web & mobile: a delivery product. Dispatch map in the browser, the   */
/* customer's tracking screen on the phone, a push notification.        */
/* ------------------------------------------------------------------ */

const ROUTE = "M24 106 C 40 106, 42 90, 58 86 S 84 80, 94 68 S 112 54, 128 52";

const STREETS = [
  "M0 88 L170 70",
  "M0 40 L170 22",
  "M0 118 L170 104",
  "M38 0 L50 130",
  "M96 0 L104 130",
  "M140 0 L146 130",
  "M0 64 L80 54",
];

const BLOCKS: Array<[number, number, number, number]> = [
  [8, 46, 26, 14],
  [56, 30, 32, 18],
  [110, 44, 24, 16],
  [12, 92, 20, 12],
  [112, 82, 26, 14],
  [150, 52, 18, 14],
  [58, 98, 30, 10],
];

function AppsScene() {
  return (
    <div className="absolute inset-0">
      {/* Dispatch dashboard */}
      <div className="absolute inset-y-3.5 left-3.5 right-[24%] flex flex-col overflow-hidden rounded-lg border border-line-strong bg-ink-2 @md:inset-y-4 @md:left-4">
        <div className="flex h-6 shrink-0 items-center gap-1 border-b border-line px-2.5">
          <span className="size-1.5 rounded-full bg-white/15" />
          <span className="size-1.5 rounded-full bg-white/15" />
          <span className="size-1.5 rounded-full bg-white/15" />
          <span className="ml-2 truncate rounded-full bg-white/5 px-2 font-mono text-[0.88em] leading-[1.6em] text-dim">
            dispatch.yourproduct.com
          </span>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden bg-[#121110]">
          <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 170 130"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            {/* River and park */}
            <path d="M-4 12 C 30 20, 60 6, 92 14 S 150 4, 176 10" stroke="rgb(120 150 190 / 0.1)" strokeWidth={9} />
            <rect x={60} y={58} width={26} height={22} rx={3} fill="rgb(110 160 110 / 0.08)" />
            {BLOCKS.map(([x, y, w, h], index) => (
              <rect key={index} x={x} y={y} width={w} height={h} rx={1.5} fill="rgb(255 255 255 / 0.035)" />
            ))}
            {STREETS.map((street) => (
              <path key={street} d={street} stroke="rgb(255 255 255 / 0.07)" strokeWidth={2.2} />
            ))}

            {/* Route: a soft glow, then marching ember dashes. */}
            <path d={ROUTE} stroke="rgb(255 176 32 / 0.16)" strokeWidth={5} strokeLinecap="round" />
            <path d={ROUTE} className="hs-route" stroke="var(--color-ember)" strokeWidth={1.4} strokeLinecap="round" />

            {/* Restaurant */}
            <g transform="translate(24 106)">
              <rect x={-4.5} y={-4.5} width={9} height={9} rx={2} fill="var(--color-ember)" />
              <path d="M-2 -1.5 v3.5 M0 -1.5 v3.5 M2 -1.5 v3.5" stroke="#121110" strokeWidth={0.9} />
            </g>
            {/* Customer */}
            <g transform="translate(128 52)">
              <circle r={5.5} fill="rgb(236 226 210 / 0.12)" />
              <circle r={2.6} fill="var(--color-paper)" />
            </g>

            {/* Courier, riding the route. The still dot is what reduced motion sees. */}
            <g className="hs-courier-still">
              <circle cx={94} cy={68} r={3} fill="var(--color-ember)" />
            </g>
            <g className="hs-courier">
              <circle r={7} fill="rgb(255 176 32 / 0.18)">
                <animate attributeName="r" values="4;8;4" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle r={3} fill="var(--color-ember)" stroke="#121110" strokeWidth={1} />
              <animateMotion
                path={ROUTE}
                dur="9s"
                repeatCount="indefinite"
                calcMode="linear"
                keyPoints="0;0.92;0.92"
                keyTimes="0;0.9;1"
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.05;0.94;1"
                dur="9s"
                repeatCount="indefinite"
              />
            </g>
          </svg>

          <div className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full border border-line bg-ink/80 px-2 py-0.5 font-mono text-[0.78em] tracking-widest text-mist uppercase backdrop-blur-sm">
            <span className="size-1.5 animate-soft-pulse rounded-full bg-moss motion-reduce:animate-none" />
            Live · 128 orders
          </div>
          <div
            className="hs-pop absolute top-8 left-2 rounded-md border border-line bg-ink/85 px-2 py-1 backdrop-blur-sm"
            style={d(0.3)}
          >
            <p className="font-mono text-[0.78em] text-dim">#4821 · Ali R.</p>
            <p className="text-[0.95em] font-medium text-paper">
              1.2 km · <span className="text-ember">ETA 8 min</span>
            </p>
          </div>
        </div>
      </div>

      {/* Customer's phone, cropped by the scene's bottom edge. */}
      <div className="absolute top-5 right-3 h-[125%] w-[34%] max-w-34 rounded-[1.1rem] border border-line-strong bg-ink-3 p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] @md:right-4">
        <div className="flex h-full flex-col rounded-[0.8rem] bg-ink-2 px-2 pt-1.5">
          <span className="mx-auto mb-2 block h-1 w-7 rounded-full bg-white/15" />
          <p className="text-[0.85em] text-dim">Arriving in</p>
          <p className="font-display text-[1.9em] leading-none font-semibold text-paper tabular-nums">
            8<span className="ml-0.5 text-[0.55em] text-mist">min</span>
          </p>
          <div className="mt-2 grid grid-cols-3 gap-0.5">
            <span className="h-1 rounded-full bg-ember" />
            <span className="h-1 rounded-full bg-ember" />
            <span className="relative h-1 overflow-hidden rounded-full bg-white/10">
              <span className="hs-fill absolute inset-y-0 left-0 w-1/2 rounded-full bg-ember" />
            </span>
          </div>
          <ul className="mt-2 space-y-1.5 text-[0.85em]">
            {[
              ["Confirmed", "7:42"],
              ["Picked up", "7:51"],
            ].map(([step, time]) => (
              <li key={step} className="flex items-center gap-1.5">
                <span className="grid size-[1.3em] shrink-0 place-items-center rounded-full bg-moss/15">
                  <Check className="size-[0.8em] text-moss" />
                </span>
                <span className="flex-1 truncate text-mist">{step}</span>
                <span className="font-mono text-[0.9em] text-dim">{time}</span>
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <span className="grid size-[1.3em] shrink-0 place-items-center rounded-full border border-ember/60">
                <span className="size-[0.45em] animate-soft-pulse rounded-full bg-ember motion-reduce:animate-none" />
              </span>
              <span className="flex-1 truncate text-paper">On the way</span>
            </li>
          </ul>
          <div className="mt-2 flex items-center justify-between rounded-md bg-white/4 px-1.5 py-1 text-[0.82em]">
            <span className="truncate text-dim">Apple Pay</span>
            <span className="font-mono text-paper">$24.50</span>
          </div>
        </div>
      </div>

      {/* Push notification landing on the phone. */}
      <div
        className="hs-drop absolute right-3 bottom-[5%] flex w-[56%] max-w-56 items-center gap-1.5 rounded-xl border border-line-strong bg-ink-3/95 p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.95)] backdrop-blur-md @md:right-4"
        style={d(1.4)}
      >
        <span className="grid size-[2.2em] shrink-0 place-items-center rounded-lg bg-ember font-display text-[0.95em] font-bold text-ink">
          Y
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-1">
            <span className="truncate text-[0.88em] font-semibold text-paper">Your order is close</span>
            <span className="shrink-0 font-mono text-[0.75em] text-dim">now</span>
          </span>
          <span className="block truncate text-[0.82em] text-mist">Ali is 2 minutes away</span>
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AI agent: a support email comes in; the agent looks up the order,   */
/* checks policy, asks you to approve the refund, then replies.         */
/* ------------------------------------------------------------------ */

type Step = { tool: string; result: string; delay: number; approval?: boolean };

const STEPS: Step[] = [
  { tool: "shopify.get_order", result: "#48213 · delivered Mar 3 · $34.00", delay: 0.5 },
  { tool: "policy.search", result: "Damaged in 30 days → full refund", delay: 1.2 },
  { tool: "stripe.refund", result: "$34.00 to Visa ••42", delay: 1.9, approval: true },
  { tool: "gmail.reply", result: "Sent to Hamza, with tracking for a new one", delay: 4.3 },
];

function AgentScene() {
  return (
    <div className="agent-scene absolute inset-0 flex gap-2.5 p-3 @md:gap-3 @md:p-3.5">
      {/* Incoming support email */}
      <div className="flex w-[40%] shrink-0 flex-col rounded-lg border border-line-strong bg-ink-2 p-2">
        <p className="flex items-center gap-1 font-mono text-[0.75em] tracking-[0.12em] text-dim uppercase">
          <span className="size-1 rounded-full bg-moss" /> Support inbox
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="grid size-[2em] shrink-0 place-items-center rounded-full bg-[#c46a4a]/30 text-[0.85em] font-semibold text-paper">
            HM
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[0.92em] font-medium text-paper">Hamza Malik</span>
            <span className="block truncate text-[0.78em] text-dim">2 min ago</span>
          </span>
        </div>
        <p className="mt-1.5 text-[0.92em] leading-snug font-medium text-paper">Order #48213 arrived damaged</p>
        <p className="mt-1 text-[0.85em] leading-snug text-mist">
          The mug was cracked in the box. Can I get a refund or a new one?
        </p>
        {/* Attached photo of the cracked mug */}
        <div className="relative mt-auto h-[3.6em] overflow-hidden rounded-md border border-line bg-linear-to-br from-[#3b2d22] via-[#2a211a] to-[#17130f]">
          <svg
            viewBox="0 0 60 36"
            className="absolute inset-0 size-full"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
          >
            <ellipse cx={28} cy={31} rx={14} ry={2.4} fill="rgb(0 0 0 / 0.35)" />
            <path d="M33 12 h3.5 a4.5 4.5 0 0 1 0 9 H33" stroke="#d9cbb5" strokeWidth={2} opacity={0.85} />
            <path d="M19 8 h15 v18 a3 3 0 0 1 -3 3 h-9 a3 3 0 0 1 -3 -3 Z" fill="#e4d7c2" />
            <ellipse cx={26.5} cy={8} rx={7.5} ry={1.6} fill="#c9b99f" />
            <path d="M27 8.5 l-2 5 l3 3 l-2.5 5 l2 3.5" stroke="#2a211a" strokeWidth={0.8} strokeLinejoin="round" />
          </svg>
          <span className="absolute bottom-0.5 left-1 font-mono text-[0.7em] text-mist/70">IMG_2041.jpg</span>
        </div>
      </div>

      {/* Agent run */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="relative grid size-[1.9em] shrink-0 place-items-center rounded-full border border-ember/50 bg-ink-2">
            <span className="hs-ring absolute inset-0 rounded-full border border-ember/40" />
            <Spark className="size-[1.1em] text-ember" />
          </span>
          <p className="min-w-0 flex-1 truncate font-display text-[1.05em] font-semibold text-paper">Support agent</p>
          <span className="shrink-0 font-mono text-[0.75em] text-dim">4 tools · 6.1s</span>
        </div>

        <ol className="relative mt-2 flex flex-1 flex-col justify-between gap-1.5 pl-3">
          <span aria-hidden className="absolute top-1 bottom-1 left-[0.3em] w-px bg-line-strong" />
          <span aria-hidden className="hs-trace absolute top-1 bottom-1 left-[0.3em] w-px origin-top bg-ember/70" />
          {STEPS.map((step) => (
            <li
              key={step.tool}
              className={`hs-pop relative rounded-md border px-1.5 py-1 ${
                step.approval ? "border-ember/40 bg-ember/6" : "border-line bg-ink-2"
              }`}
              style={d(step.delay)}
            >
              <span
                aria-hidden
                className="absolute top-1/2 -left-3 grid size-[0.7em] -translate-y-1/2 place-items-center rounded-full border border-ember/70 bg-ink"
              />
              <p className="flex items-center gap-1">
                <span className="min-w-0 flex-1 truncate font-mono text-[0.85em] text-paper">{step.tool}</span>
                {step.approval ? (
                  <span className="relative shrink-0">
                    {/* Finished state: approved. The button shows first, gets pressed, then gives way. */}
                    <span
                      className="hs-pop inline-flex items-center gap-0.5 rounded-full bg-moss/15 px-1.5 font-mono text-[0.72em] leading-[1.7em] text-moss"
                      style={d(3.75)}
                    >
                      <Check className="size-[0.9em]" /> Approved
                    </span>
                    <span
                      className="hs-approve absolute inset-y-0 right-0 inline-flex items-center rounded-full bg-ember px-2 text-[0.75em] font-semibold whitespace-nowrap text-ink"
                      style={d(2.1)}
                    >
                      Approve
                    </span>
                  </span>
                ) : (
                  <span
                    className="hs-check grid size-[1.2em] shrink-0 place-items-center rounded-full bg-moss/15"
                    style={d(step.delay + 0.45)}
                  >
                    <Check className="size-[0.75em] text-moss" />
                  </span>
                )}
              </p>
              <p className="truncate text-[0.82em] text-mist">
                {step.approval ? (
                  <>
                    <span className="text-ember">Held for your sign-off</span> · {step.result}
                  </>
                ) : (
                  step.result
                )}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RAG: an HR assistant. The question lands in embedding space, the     */
/* nearest passages light up with their scores, the answer cites them. */
/* ------------------------------------------------------------------ */

/** Deterministic scatter (same on server and client). */
function scatter(count: number, seed: number) {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const clusters: Array<[number, number]> = [
    [26, 34],
    [70, 30],
    [36, 86],
    [78, 92],
  ];
  return Array.from({ length: count }, (_, index) => {
    const [cx, cy] = clusters[index % clusters.length]!;
    const angle = rand() * Math.PI * 2;
    const radius = 4 + rand() * 17;
    return {
      x: Math.round((cx + Math.cos(angle) * radius) * 10) / 10,
      y: Math.round((cy + Math.sin(angle) * radius * 1.1) * 10) / 10,
      r: Math.round((0.9 + rand() * 0.9) * 10) / 10,
    };
  });
}

const POINTS = scatter(64, 7);
const QUERY = { x: 54, y: 62 };
const HITS = [
  { n: "1", x: 66, y: 48, score: "0.92", label: "Expense policy" },
  { n: "2", x: 42, y: 74, score: "0.87", label: "Finance FAQ" },
  { n: "3", x: 62, y: 80, score: "0.81", label: "Handbook" },
];

function RagScene() {
  return (
    <div className="rag-scene absolute inset-0 flex gap-2.5 p-3 @md:gap-3 @md:p-3.5">
      {/* Retrieval: the question among your document chunks. */}
      <div className="relative w-[44%] shrink-0 overflow-hidden rounded-lg border border-line-strong bg-[#121110]">
        <p className="absolute top-1.5 left-2 z-10 font-mono text-[0.75em] tracking-widest text-dim uppercase">
          12,480 chunks
        </p>
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice">
          <circle
            cx={QUERY.x}
            cy={QUERY.y}
            r={26}
            className="hs-radar"
            fill="rgb(255 176 32 / 0.05)"
            stroke="rgb(255 176 32 / 0.25)"
            strokeWidth={0.4}
          />
          {POINTS.map((point, index) => (
            <circle key={index} cx={point.x} cy={point.y} r={point.r} fill="rgb(236 226 210 / 0.22)" />
          ))}
          {HITS.map((hit, index) => (
            <g key={hit.n} data-hit={hit.n}>
              <line
                x1={QUERY.x}
                y1={QUERY.y}
                x2={hit.x}
                y2={hit.y}
                pathLength={1}
                className="hs-link"
                stroke="var(--color-ember)"
                strokeWidth={0.6}
                style={d(0.6 + index * 0.15)}
              />
              <circle
                cx={hit.x}
                cy={hit.y}
                r={2.4}
                fill="var(--color-ember)"
                className="hs-hit"
                style={d(0.75 + index * 0.15)}
              />
              <text
                x={hit.x + (hit.x > QUERY.x ? 3.5 : -3.5)}
                y={hit.y - 2.5}
                textAnchor={hit.x > QUERY.x ? "start" : "end"}
                className="hs-hit font-mono"
                fontSize={5.2}
                fill="var(--color-ember)"
                style={d(0.85 + index * 0.15)}
              >
                {hit.score}
              </text>
            </g>
          ))}
          {/* The question */}
          <g transform={`translate(${QUERY.x} ${QUERY.y})`}>
            <circle r={4.2} fill="var(--color-paper)" />
            <path d="M0 -2.2 L0.6 -0.6 L2.2 0 L0.6 0.6 L0 2.2 L-0.6 0.6 L-2.2 0 L-0.6 -0.6 Z" fill="#121110" />
          </g>
        </svg>
      </div>

      {/* Conversation */}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        <p className="ml-auto max-w-[94%] rounded-xl rounded-br-sm bg-white/6 px-2 py-1.5 text-[0.95em] leading-snug text-paper">
          Can contractors expense a home-office chair?
        </p>
        <div className="rounded-xl rounded-bl-sm border border-ember/25 bg-ember/5 px-2 py-1.5">
          <p className="mb-0.5 flex items-center gap-1 font-mono text-[0.72em] tracking-[0.12em] text-ember uppercase">
            <Spark className="size-[1em]" /> People Ops
          </p>
          <p className="text-[0.95em] leading-snug text-paper/90">
            {ANSWER.map((part, index) =>
              typeof part === "string" ? (
                <span key={index} className="hs-word" style={d(1.3 + index * 0.06)}>
                  {part}
                </span>
              ) : (
                <sup
                  key={index}
                  className="hs-word ml-px font-mono text-[0.75em] text-ember"
                  style={d(1.3 + index * 0.06)}
                >
                  {part.cite}
                </sup>
              ),
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {HITS.slice(0, 2).map((hit, index) => (
            <span
              key={hit.n}
              data-cite-chip={hit.n}
              className="hs-pop inline-flex max-w-full items-center gap-1 rounded-full border border-line-strong px-1.5 py-0.5 font-mono text-[0.78em] text-mist"
              style={d(2.6 + index * 0.15)}
            >
              <span className="text-ember">[{hit.n}]</span>
              <span className="truncate">{index === 0 ? "expenses.pdf · p.4" : "Finance FAQ"}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The streamed answer: words fade in one by one; citations sit right after the claim. */
const ANSWER: Array<string | { cite: string }> = [
  "Yes, ",
  "up ",
  "to ",
  "$300 ",
  "once ",
  "a ",
  "year",
  { cite: "1" },
  ", with ",
  "a ",
  "receipt ",
  "filed ",
  "within ",
  "30 ",
  "days",
  { cite: "2" },
  ".",
];

/* ------------------------------------------------------------------ */

function Check({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2c.4 4.6 2.4 7.4 7 8-4.6.6-6.6 3.4-7 8-.4-4.6-2.4-7.4-7-8 4.6-.6 6.6-3.4 7-8z" opacity="0.95" />
      <path
        d="M19 15c.2 1.7.9 2.6 2.5 2.8-1.6.2-2.3 1.1-2.5 2.7-.2-1.6-.9-2.5-2.5-2.7 1.6-.2 2.3-1.1 2.5-2.8z"
        opacity="0.6"
      />
    </svg>
  );
}

/**
 * The hero deck's cards, by service icon: card text, the scene, and what screen
 * readers get instead of the (decorative) scene. The deck shows a card for each
 * service in Sanity that has an entry here, in the services' order.
 */
export const DECK: Partial<
  Record<
    ServiceIcon,
    { tab: string; title: string; tag: string; blurb: string; description: string; Scene: ComponentType }
  >
> = {
  apps: {
    tab: "Apps",
    title: "Web & mobile apps",
    tag: "Next.js · React Native",
    blurb: "One product on the web, iOS and Android, with auth, payments and the backend done properly.",
    description:
      "Illustration: a food delivery product. A web dispatch map shows the courier riding to the customer, while the customer's phone shows the order arriving in 8 minutes, paid with Apple Pay, and a push notification that the courier is close.",
    Scene: AppsScene,
  },
  agent: {
    tab: "Agents",
    title: "AI agents",
    tag: "MCP · OAuth",
    blurb: "Agents that act through your own APIs and tools, with scoped access and your sign-off where it matters.",
    description:
      "Illustration: a customer emails support that her mug arrived cracked. A support agent looks up the order in Shopify, checks the refund policy, holds the Stripe refund until you approve it, then replies to the customer.",
    Scene: AgentScene,
  },
  rag: {
    tab: "RAG",
    title: "RAG assistants",
    tag: "Your docs · cited",
    blurb: "Answers drawn from your own documents and data, with every claim linked to the page it came from.",
    description:
      "Illustration: an HR assistant searches 12,480 chunks of company documents, finds the closest passages, and answers whether contractors can expense a home-office chair, citing the expense policy and the finance FAQ.",
    Scene: RagScene,
  },
};
