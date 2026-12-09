import type { CSSProperties, ReactNode } from "react";

import type { Project, ProjectVisualKind } from "@/lib/content";
import { cn } from "@/lib/utils";

import { VisualFrame } from "./VisualFrame";

/**
 * Animated scenes that stand in for project screenshots: on the Work cards and as the
 * hero of each case study. The kind comes from the project's "Visual" field in Sanity,
 * or is inferred from its title and summary (lib/content.ts).
 *
 * Each scene is one SVG on a 400×250 canvas, drawn in its finished state. CSS in the
 * "Project visuals" block of app/globals.css animates it:
 *   pv-in      build-up, once, when the frame comes into view (or on load for heroes)
 *   pv-s1…s6   a story told in steps, on a loop (--pv-from sets where a step enters from)
 *   pv-pulse, pv-bar, pv-fill, pv-draw, pv-hop, pv-scroll-x/y, pv-float   ambient loops
 * Loops pause off-screen. Reduced motion sees the finished frame. Decorative: hidden
 * from assistive tech, the card or page around it names the project.
 *
 * Elements that animate with CSS transforms never carry a transform attribute
 * themselves (CSS would replace it): position them with coordinates, or wrap them.
 */

const EMBER = "var(--color-ember)";
const PAPER = "var(--color-paper)";
const MIST = "var(--color-mist)";
const MOSS = "var(--color-moss)";
const LINE = "rgb(255 255 255 / 0.08)";
const LINE_STRONG = "rgb(255 255 255 / 0.16)";
const FAINT = "rgb(255 255 255 / 0.05)";
const SKELETON = "rgb(255 255 255 / 0.1)";
const PANEL = "#151517";
const PANEL_2 = "#1d1d20";
const INK = "#0d0d0f";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
const d = (seconds: number) => v({ "--d": `${seconds}s` });

function Label({
  x,
  y,
  children,
  size = 7,
  fill = MIST,
  weight,
  anchor,
  mono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  mono?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      fontWeight={weight}
      textAnchor={anchor}
      fontFamily={mono ? "var(--font-mono)" : "var(--font-sans)"}
    >
      {children}
    </text>
  );
}

/** A grey bar standing in for a line of text. */
function Skeleton({ x, y, w, h = 4, fill = SKELETON }: { x: number; y: number; w: number; h?: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;
}

/** An app window: frame, title bar with three dots and a label. */
function Window({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={9} fill={PANEL} stroke={LINE_STRONG} />
      <path d={`M${x} ${y + 16} H${x + w}`} stroke={LINE} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 9 + i * 7} cy={y + 8} r={2} fill="rgb(255 255 255 / 0.15)" />
      ))}
      <Label x={x + 36} y={y + 10.5} size={6} mono fill="var(--color-dim)">
        {label}
      </Label>
    </g>
  );
}

function Check({ cx, cy, r = 5, fill = MOSS }: { cx: number; cy: number; r?: number; fill?: string }) {
  const s = r / 5;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <path
        d={`M${cx - 2.2 * s} ${cy} l${1.6 * s} ${1.6 * s} l${3 * s} ${-3.2 * s}`}
        stroke={INK}
        strokeWidth={1.3 * s}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard: KPIs, a bar chart that keeps moving, an approval going    */
/* through.                                                             */
/* ------------------------------------------------------------------ */

const BARS = [46, 62, 38, 74, 58, 88, 66, 96, 80];

function DashboardScene({ label }: { label: string }) {
  return (
    <>
      <g className="pv-in" style={d(0)}>
        <Window x={16} y={14} w={368} h={222} label={label} />
        {/* Sidebar */}
        <rect x={16.5} y={30.5} width={60} height={205} fill="rgb(255 255 255 / 0.015)" />
        <path d="M76.5 30 V236" stroke={LINE} />
        <rect x={26} y={40} width={10} height={10} rx={2.5} fill={EMBER} />
        {[64, 80, 96, 112, 128].map((y, i) => (
          <rect key={y} x={26} y={y} width={i === 1 ? 42 : 36} height={8} rx={4} fill={i === 1 ? "rgb(255 176 32 / 0.18)" : FAINT} />
        ))}
        <circle cx={31} cy={84} r={1.8} fill={EMBER} />
      </g>

      {/* KPI tiles */}
      {[
        { x: 88, label: "Open roles", value: "128", delta: "+12%" },
        { x: 184, label: "Vendors", value: "42", delta: "+3" },
        { x: 280, label: "Fill rate", value: "94%", delta: "+4.1%" },
      ].map((tile, i) => (
        <g key={tile.label} className="pv-in" style={d(0.12 + i * 0.08)}>
          <rect x={tile.x} y={40} width={88} height={42} rx={7} fill={PANEL_2} stroke={LINE} />
          <Label x={tile.x + 9} y={53} size={6}>
            {tile.label}
          </Label>
          <Label x={tile.x + 9} y={72} size={14} fill={PAPER} weight={600}>
            {tile.value}
          </Label>
          <Label x={tile.x + 80} y={72} size={6} fill={MOSS} anchor="end" mono>
            {tile.delta}
          </Label>
        </g>
      ))}

      {/* Bar chart */}
      <g className="pv-in" style={d(0.36)}>
        <rect x={88} y={90} width={176} height={136} rx={7} fill={PANEL_2} stroke={LINE} />
        <Label x={97} y={105} size={7} fill={PAPER} weight={600}>
          Placements
        </Label>
        <Label x={255} y={105} size={6} anchor="end" mono>
          12 weeks
        </Label>
        {[134, 160, 186].map((y) => (
          <path key={y} d={`M97 ${y} H255`} stroke={LINE} strokeDasharray="2 3" />
        ))}
        <path d="M97 214 H255" stroke={LINE_STRONG} />
        {BARS.map((h, i) => (
          <rect
            key={i}
            className="pv-bar"
            style={d(i * 0.18)}
            x={99 + i * 17.5}
            y={214 - h}
            width={10}
            height={h}
            rx={2.5}
            fill={i === BARS.length - 1 ? EMBER : "rgb(255 255 255 / 0.14)"}
          />
        ))}
      </g>

      {/* Approvals: the second one goes through on a loop. */}
      <g className="pv-in" style={d(0.46)}>
        <rect x={272} y={90} width={96} height={136} rx={7} fill={PANEL_2} stroke={LINE} />
        <Label x={281} y={105} size={7} fill={PAPER} weight={600}>
          Approvals
        </Label>
        {[0, 1, 2, 3].map((i) => {
          const y = 116 + i * 26;
          return (
            <g key={i}>
              <circle cx={286} cy={y + 8} r={5.5} fill={["#3a3530", "#2c3a33", "#3a2f2f", "#2f3340"][i]} />
              <Skeleton x={296} y={y + 3} w={[34, 28, 38, 30][i]!} />
              <Skeleton x={296} y={y + 10} w={[22, 26, 18, 24][i]!} h={3} fill={FAINT} />
              <rect x={338} y={y + 3} width={24} height={10} rx={5} fill={i === 0 ? "rgb(126 226 168 / 0.16)" : FAINT} />
              <Label x={350} y={y + 10} size={5} anchor="middle" fill={i === 0 ? MOSS : MIST} mono>
                {i === 0 ? "done" : "wait"}
              </Label>
            </g>
          );
        })}
        <g className="pv-s3">
          <rect x={274} y={140} width={92} height={18} rx={5} fill="rgb(255 176 32 / 0.06)" />
          <rect x={338} y={145} width={24} height={10} rx={5} fill="#22302a" />
          <Label x={350} y={152} size={5} anchor="middle" fill={MOSS} mono>
            done
          </Label>
        </g>
      </g>

      {/* Toast */}
      <g className="pv-s4" style={v({ "--pv-from": "8px" })}>
        <rect x={150} y={196} width={150} height={26} rx={7} fill={PANEL} stroke={LINE_STRONG} />
        <Check cx={164} cy={209} r={5} />
        <Label x={174} y={207} size={6.5} fill={PAPER} weight={600}>
          Timesheet approved
        </Label>
        <Label x={174} y={216} size={5.5}>
          Vendor portal · just now
        </Label>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Agent: an assistant asked in plain words calls tools on the product, */
/* and the records update next to it.                                  */
/* ------------------------------------------------------------------ */

const LEADS = [
  { name: "Sara K.", stage: "Contacted" },
  { name: "Omar R.", stage: "New" },
  { name: "Lena M.", stage: "Meeting" },
  { name: "Daniel P.", stage: "New" },
];

function AgentScene() {
  return (
    <>
      <g className="pv-in" style={d(0)}>
        <Window x={16} y={14} w={196} h={222} label="assistant · mcp" />
      </g>

      {/* The request */}
      <g className="pv-s1">
        <rect x={64} y={38} width={138} height={30} rx={8} fill="rgb(255 176 32 / 0.12)" stroke="rgb(255 176 32 / 0.3)" />
        <Label x={72} y={50.5} size={6.5} fill={PAPER}>
          Log my call with Sara and add
        </Label>
        <Label x={72} y={60.5} size={6.5} fill={PAPER}>
          a follow-up for Friday.
        </Label>
      </g>

      {/* Tool calls */}
      {[
        { y: 78, name: "log_activity", arg: "lead: Sara K.", step: 2 },
        { y: 104, name: "create_task", arg: "due: Fri", step: 3 },
      ].map((call) => (
        <g key={call.name}>
          <g className={`pv-s${call.step}`}>
            <rect x={26} y={call.y} width={152} height={20} rx={5} fill={PANEL_2} stroke={LINE} />
            <path d={`M33 ${call.y + 7} l3 3 l-3 3`} stroke={EMBER} strokeWidth={1.2} fill="none" />
            <Label x={41} y={call.y + 12.5} size={6.5} fill={PAPER} mono>
              {call.name}
            </Label>
            <Label x={160} y={call.y + 12.5} size={5.5} anchor="end" mono>
              {call.arg}
            </Label>
          </g>
          <g className={`pv-s${call.step + 1}`} style={v({ "--pv-from": "0px" })}>
            <Check cx={190} cy={call.y + 10} r={5} />
          </g>
        </g>
      ))}

      {/* The answer */}
      <g className="pv-s5">
        <rect x={26} y={134} width={176} height={36} rx={8} fill="rgb(255 255 255 / 0.04)" />
        <Label x={34} y={148} size={6.5} fill={PAPER}>
          Done. The call is on Sara&apos;s lead and
        </Label>
        <Label x={34} y={158} size={6.5} fill={PAPER}>
          a follow-up is set for Friday.
        </Label>
      </g>

      <g className="pv-in" style={d(0.1)}>
        <rect x={26} y={206} width={176} height={20} rx={10} fill={PANEL_2} stroke={LINE} />
        <Skeleton x={36} y={214} w={70} fill={FAINT} />
        <circle cx={192} cy={216} r={6} fill={EMBER} />
        <path d="M192 219 V213.5 M189.5 216 l2.5 -2.5 l2.5 2.5" stroke={INK} strokeWidth={1.2} fill="none" />
      </g>

      {/* The CRM */}
      <g className="pv-in" style={d(0.2)}>
        <Window x={222} y={14} w={162} h={222} label="crm · leads" />
        <Label x={232} y={46} size={8} fill={PAPER} weight={600}>
          Leads
        </Label>
        <rect x={340} y={37} width={34} height={13} rx={6.5} fill="rgb(255 176 32 / 0.15)" />
        <Label x={357} y={46} size={6} anchor="middle" fill={EMBER}>
          + New
        </Label>
        {LEADS.map((lead, i) => {
          const y = 58 + i * 28;
          return (
            <g key={lead.name}>
              <path d={`M232 ${y + 26} H374`} stroke={LINE} />
              <circle cx={240} cy={y + 12} r={6} fill={["#3a3530", "#2c3a33", "#3a2f2f", "#2f3340"][i]} />
              <Label x={251} y={y + 11} size={6.5} fill={PAPER}>
                {lead.name}
              </Label>
              <Skeleton x={251} y={y + 15} w={34} h={3} fill={FAINT} />
              <Label x={372} y={y + 14} size={5.5} anchor="end" mono>
                {lead.stage}
              </Label>
            </g>
          );
        })}
        <g>
          <rect x={232} y={208} width={6} height={5} rx={1} fill={MIST} />
          <path d="M233.5 208 v-1.5 a1.5 1.5 0 0 1 3 0 V208" stroke={MIST} fill="none" />
          <Label x={243} y={213} size={5.5} mono>
            OAuth 2.1 · scoped access
          </Label>
        </g>
      </g>

      {/* Sara's row lights up when the activity lands, then the task appears. */}
      <g className="pv-s3" style={v({ "--pv-from": "0px" })}>
        <rect x={226} y={58} width={154} height={26} rx={5} fill="rgb(255 176 32 / 0.08)" stroke="rgb(255 176 32 / 0.35)" />
        <rect x={318} y={64} width={58} height={13} rx={6.5} fill="#1f2e27" />
        <Label x={348} y={72.5} size={5.5} anchor="middle" fill={MOSS} mono>
          call logged
        </Label>
      </g>
      <g className="pv-s4">
        <rect x={232} y={172} width={142} height={24} rx={6} fill={PANEL_2} stroke={LINE_STRONG} />
        <rect x={239} y={179} width={10} height={10} rx={2.5} fill="none" stroke={EMBER} />
        <Label x={255} y={186.5} size={6.5} fill={PAPER}>
          Follow up with Sara
        </Label>
        <Label x={368} y={186.5} size={5.5} anchor="end" fill={EMBER} mono>
          Fri
        </Label>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Map: live figures on a world map, hotspots pulsing by size.          */
/* ------------------------------------------------------------------ */

const LAND = [
  "M58 62 C 78 42, 132 40, 152 60 C 162 75, 142 95, 127 100 C 117 120, 102 130, 97 140 C 87 125, 72 110, 64 95 C 56 85, 50 72, 58 62 Z",
  "M112 150 C 127 145, 142 155, 140 175 C 137 195, 127 212, 117 220 C 112 205, 104 185, 106 168 C 107 158, 107 152, 112 150 Z",
  "M190 55 C 220 40, 300 40, 345 58 C 365 68, 360 90, 340 100 C 320 108, 300 112, 285 125 C 270 120, 255 112, 240 110 C 225 108, 210 100, 200 90 C 188 80, 182 65, 190 55 Z",
  "M205 117 C 225 112, 245 120, 250 137 C 255 157, 245 177, 232 197 C 225 187, 215 172, 210 157 C 205 142, 198 127, 205 117 Z",
  "M318 165 C 333 158, 353 162, 358 175 C 360 188, 343 195, 328 192 C 316 188, 310 175, 318 165 Z",
];

const HOTSPOTS: Array<[number, number, number]> = [
  [98, 74, 10],
  [128, 90, 6],
  [236, 68, 12],
  [272, 60, 7],
  [302, 94, 9],
  [226, 150, 6],
  [122, 180, 8],
  [338, 178, 5],
  [256, 90, 6],
  [84, 98, 5],
];

function MapScene() {
  return (
    <>
      <g className="pv-in" style={d(0)}>
        <rect x={16} y={14} width={368} height={222} rx={10} fill="#121214" stroke={LINE_STRONG} />
        {[54, 94, 134, 174, 214].map((y) => (
          <path key={y} d={`M16 ${y} H384`} stroke="rgb(255 255 255 / 0.035)" />
        ))}
        {[80, 140, 200, 260, 320].map((x) => (
          <path key={x} d={`M${x} 14 Q ${x + (x - 200) * 0.12} 125 ${x} 236`} stroke="rgb(255 255 255 / 0.035)" fill="none" />
        ))}
        {LAND.map((path) => (
          <path key={path} d={path} fill="rgb(255 255 255 / 0.055)" stroke="rgb(255 255 255 / 0.08)" />
        ))}
      </g>

      {HOTSPOTS.map(([x, y, r], i) => (
        <g key={i} className="pv-in" style={d(0.2 + i * 0.05)}>
          <circle className="pv-pulse" style={d(i * 0.37)} cx={x} cy={y} r={r} fill="none" stroke={EMBER} />
          <circle cx={x} cy={y} r={r} fill="rgb(255 176 32 / 0.22)" stroke="rgb(255 176 32 / 0.6)" />
          <circle cx={x} cy={y} r={1.6} fill={EMBER} />
        </g>
      ))}

      {/* Totals */}
      <g className="pv-in" style={d(0.5)}>
        <rect x={28} y={160} width={98} height={64} rx={8} fill="rgb(21 21 23 / 0.92)" stroke={LINE_STRONG} />
        <Label x={37} y={174} size={6} mono>
          WORLDWIDE
        </Label>
        {[
          { label: "Cases", color: EMBER, w: 46 },
          { label: "Recovered", color: MOSS, w: 38 },
          { label: "Deaths", color: MIST, w: 14 },
        ].map((row, i) => (
          <g key={row.label}>
            <circle cx={40} cy={186 + i * 13} r={2} fill={row.color} />
            <Label x={46} y={188.5 + i * 13} size={6} fill={PAPER}>
              {row.label}
            </Label>
            <rect x={82} y={184.5 + i * 13} width={36} height={3.5} rx={1.75} fill={FAINT} />
            <rect
              className="pv-fill"
              style={d(i * 0.6)}
              x={82}
              y={184.5 + i * 13}
              width={(row.w / 46) * 36}
              height={3.5}
              rx={1.75}
              fill={row.color}
            />
          </g>
        ))}
      </g>

      {/* Trend */}
      <g className="pv-in" style={d(0.6)}>
        <rect x={278} y={24} width={96} height={40} rx={8} fill="rgb(21 21 23 / 0.92)" stroke={LINE_STRONG} />
        <Label x={286} y={36} size={5.5} mono>
          NEW CASES · 7D
        </Label>
        <path d="M286 56 C 296 54, 300 48, 308 50 S 322 42, 330 45 S 346 36, 352 38 S 362 32, 366 30" stroke="rgb(255 176 32 / 0.2)" strokeWidth={2} fill="none" />
        <path
          className="pv-draw"
          pathLength={1}
          d="M286 56 C 296 54, 300 48, 308 50 S 322 42, 330 45 S 346 36, 352 38 S 362 32, 366 30"
          stroke={EMBER}
          strokeWidth={1.3}
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* Metric tabs */}
      <g className="pv-in" style={d(0.7)}>
        <rect x={150} y={208} width={166} height={18} rx={9} fill="rgb(21 21 23 / 0.92)" stroke={LINE_STRONG} />
        <rect className="pv-hop" style={v({ "--pv-step": "54px" })} x={153} y={211} width={52} height={12} rx={6} fill="rgb(255 176 32 / 0.18)" />
        {["Cases", "Recovered", "Deaths"].map((tab, i) => (
          <Label key={tab} x={179 + i * 54} y={219.5} size={6} anchor="middle" fill={PAPER}>
            {tab}
          </Label>
        ))}
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile: an ordering app on a phone; the list scrolls, the cart       */
/* fills, payment goes through.                                         */
/* ------------------------------------------------------------------ */

const FOOD_TONES = [
  ["#ffb020", "#a0521a"],
  ["#7ee2a8", "#2b5c45"],
  ["#ff7a5c", "#6e2a22"],
  ["#c9b38a", "#4d4334"],
];

function MobileScene({ id }: { id: string }) {
  const card = (i: number, y: number) => {
    const [from, to] = FOOD_TONES[i % FOOD_TONES.length]!;
    return (
      <g key={`${i}-${y}`}>
        <rect x={158} y={y} width={84} height={42} rx={7} fill="rgb(255 255 255 / 0.035)" />
        <rect x={161} y={y + 3} width={28} height={36} rx={5} fill={`url(#${id}-food-${i % FOOD_TONES.length})`} opacity={0.7} />
        <circle cx={175} cy={y + 21} r={7} fill={from} opacity={0.5} />
        <circle cx={175} cy={y + 21} r={4} fill={to} opacity={0.9} />
        <Skeleton x={194} y={y + 8} w={[36, 30, 40, 26][i % 4]!} fill="rgb(255 255 255 / 0.18)" />
        <Skeleton x={194} y={y + 16} w={26} h={3} />
        <Label x={194} y={y + 33} size={5.5} fill={EMBER} mono>
          ★ {["4.8", "4.6", "4.9", "4.7"][i % 4]}
        </Label>
        <Label x={238} y={y + 33} size={5} anchor="end" mono>
          {["20m", "15m", "30m", "25m"][i % 4]}
        </Label>
      </g>
    );
  };

  return (
    <>
      <defs>
        {FOOD_TONES.map(([from, to], i) => (
          <linearGradient key={i} id={`${id}-food-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} stopOpacity={0.35} />
            <stop offset="1" stopColor={to} stopOpacity={0.5} />
          </linearGradient>
        ))}
        <clipPath id={`${id}-list`}>
          <rect x={153} y={74} width={94} height={130} />
        </clipPath>
      </defs>

      <g className="pv-in" style={d(0)}>
        <rect x={146} y={8} width={108} height={234} rx={20} fill="#0a0a0b" stroke={LINE_STRONG} strokeWidth={1.5} />
        <rect x={152} y={14} width={96} height={222} rx={15} fill={PANEL} />
        <rect x={186} y={18} width={28} height={7} rx={3.5} fill="#0a0a0b" />
        <Label x={160} y={36} size={5.5} mono>
          DELIVER TO · HOME
        </Label>
        <rect x={158} y={41} width={84} height={14} rx={7} fill={FAINT} />
        <circle cx={166} cy={48} r={2.5} fill="none" stroke={MIST} strokeWidth={0.9} />
        <Label x={172} y={50.5} size={5.5} fill="var(--color-dim)">
          Search restaurants
        </Label>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={158 + i * 21.5} y={60} width={19} height={9} rx={4.5} fill={FAINT} />
        ))}
        <rect className="pv-hop" style={v({ "--pv-step": "21.5px" })} x={158} y={60} width={19} height={9} rx={4.5} fill="rgb(255 176 32 / 0.3)" />
      </g>

      <g clipPath={`url(#${id}-list)`}>
        <g className="pv-scroll-y" style={v({ "--pv-dist": "-192px", "--pv-dur": "14s" })}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => card(i, 76 + i * 48))}
        </g>
      </g>

      <g className="pv-in" style={d(0.15)}>
        <rect x={158} y={210} width={84} height={20} rx={10} fill={EMBER} />
        <Label x={168} y={222.5} size={6.5} fill={INK} weight={600}>
          View cart
        </Label>
        <Label x={232} y={222.5} size={6} anchor="end" fill={INK} mono>
          $24.60
        </Label>
      </g>
      <g className="pv-s2" style={v({ "--pv-from": "0px" })}>
        <circle cx={240} cy={210} r={5.5} fill={PAPER} stroke={EMBER} />
        <Label x={240} y={212.2} size={6} anchor="middle" fill={INK} weight={700}>
          2
        </Label>
      </g>

      {/* Around the phone */}
      <g className="pv-in" style={d(0.3)}>
        <g className="pv-float">
          <rect x={30} y={58} width={102} height={46} rx={9} fill={PANEL} stroke={LINE_STRONG} />
          <Label x={40} y={72} size={5.5} mono>
            ORDER #1042
          </Label>
          <Label x={40} y={84} size={7} fill={PAPER} weight={600}>
            Arriving in 18 min
          </Label>
          <rect x={40} y={92} width={82} height={3.5} rx={1.75} fill={FAINT} />
          <rect className="pv-fill" x={40} y={92} width={58} height={3.5} rx={1.75} fill={EMBER} />
        </g>
      </g>
      <g className="pv-in" style={d(0.4)}>
        <g className="pv-float" style={d(1.4)}>
          <rect x={268} y={48} width={96} height={24} rx={12} fill={PANEL} stroke={LINE_STRONG} />
          <Label x={316} y={63} size={6.5} anchor="middle" fill={PAPER}>
            <tspan fill={EMBER}>★ 4.8</tspan> · 1.2 km
          </Label>
        </g>
      </g>
      <g className="pv-s4">
        <rect x={266} y={150} width={106} height={36} rx={9} fill={PANEL} stroke={LINE_STRONG} />
        <Check cx={281} cy={168} r={6} />
        <Label x={292} y={165} size={7} fill={PAPER} weight={600}>
          Payment confirmed
        </Label>
        <Label x={292} y={175} size={5.5}>
          Card ending 4242
        </Label>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Layers: a burger built up layer by layer as the controls are used.   */
/* ------------------------------------------------------------------ */

const LAYERS = [
  { name: "Meat", step: 1, price: "$1.30" },
  { name: "Cheese", step: 2, price: "$0.40" },
  { name: "Salad", step: 3, price: "$0.50" },
  { name: "Bacon", step: 4, price: "$0.70" },
];

function LayersScene() {
  const drop = v({ "--pv-from": "-70px" });
  return (
    <>
      <g className="pv-in" style={d(0)}>
        <ellipse cx={136} cy={214} rx={92} ry={8} fill="rgb(255 255 255 / 0.04)" />
        <ellipse cx={136} cy={212} rx={74} ry={5} fill="rgb(255 255 255 / 0.05)" />
        {/* Bottom bun */}
        <path d="M80 190 H192 V198 C 192 206, 186 210, 176 210 H96 C 86 210, 80 206, 80 198 Z" fill="#c9832f" />
        <path d="M80 190 H192 V193 H80 Z" fill="#e8a44a" />
      </g>

      <g className="pv-s1" style={drop}>
        <rect x={76} y={175} width={120} height={15} rx={7.5} fill="#5c3424" />
        <path d="M82 180 H190" stroke="#7a4632" strokeWidth={1.5} strokeDasharray="6 5" />
      </g>
      <g className="pv-s2" style={drop}>
        <path d="M74 169 H198 L192 177 L176 172 L160 180 L146 172 L128 179 L112 172 L94 178 L80 172 Z" fill={EMBER} />
      </g>
      <g className="pv-s3" style={drop}>
        <path
          d="M72 164 C 80 158, 88 168, 96 162 S 112 168, 120 162 S 136 168, 144 162 S 160 168, 168 162 S 184 168, 192 162 L200 166 C 192 172, 80 172, 72 168 Z"
          fill="#5fbf7f"
        />
      </g>
      <g className="pv-s4" style={drop}>
        <path d="M80 156 C 92 152, 104 160, 116 155 S 140 152, 152 157 S 176 152, 192 156 L192 162 C 176 158, 164 163, 152 162 S 128 158, 116 161 S 92 158, 80 162 Z" fill="#b5523b" />
      </g>
      <g className="pv-s5" style={drop}>
        <path d="M78 152 C 78 116, 194 116, 194 152 C 194 155, 192 156, 189 156 H83 C 80 156, 78 155, 78 152 Z" fill="#d48d36" />
        <path d="M90 136 C 100 124, 130 120, 150 124" stroke="rgb(255 255 255 / 0.25)" strokeWidth={3} strokeLinecap="round" fill="none" />
        {[
          [108, 132],
          [126, 127],
          [146, 130],
          [164, 136],
          [118, 142],
          [140, 141],
          [160, 146],
        ].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={2.2} ry={1.2} fill="#f6e3b8" />
        ))}
      </g>

      {/* Controls */}
      <g className="pv-in" style={d(0.2)}>
        <Window x={236} y={22} w={148} h={206} label="build" />
        <Label x={246} y={52} size={6} mono>
          CURRENT PRICE
        </Label>
        <Label x={246} y={70} size={15} fill={PAPER} weight={600}>
          $4.90
        </Label>
        {LAYERS.map((layer, i) => {
          const y = 82 + i * 24;
          return (
            <g key={layer.name}>
              <path d={`M246 ${y + 21} H374`} stroke={LINE} />
              <Label x={246} y={y + 13} size={7} fill={PAPER}>
                {layer.name}
              </Label>
              <Label x={300} y={y + 13} size={5.5} mono>
                {layer.price}
              </Label>
              <rect x={334} y={y + 4} width={14} height={13} rx={4} fill={FAINT} />
              <path d={`M338 ${y + 10.5} h6`} stroke={MIST} strokeWidth={1.1} />
              <rect x={352} y={y + 4} width={14} height={13} rx={4} fill={FAINT} />
              <path d={`M356 ${y + 10.5} h6 M359 ${y + 7.5} v6`} stroke={MIST} strokeWidth={1.1} />
            </g>
          );
        })}
      </g>
      {LAYERS.map((layer, i) => (
        <g key={layer.name} className={`pv-s${layer.step}`} style={v({ "--pv-from": "0px" })}>
          <rect x={352} y={86 + i * 24} width={14} height={13} rx={4} fill={EMBER} />
          <path d={`M356 ${92.5 + i * 24} h6 M359 ${89.5 + i * 24} v6`} stroke={INK} strokeWidth={1.3} />
        </g>
      ))}
      <g className="pv-in" style={d(0.3)}>
        <rect x={246} y={192} width={128} height={24} rx={12} fill="rgb(255 176 32 / 0.18)" />
        <Label x={310} y={207} size={7} anchor="middle" fill={EMBER} weight={600}>
          Order now
        </Label>
      </g>
      <g className="pv-s6" style={v({ "--pv-from": "0px" })}>
        <rect x={246} y={192} width={128} height={24} rx={12} fill={EMBER} />
        <Label x={310} y={207} size={7} anchor="middle" fill={INK} weight={600}>
          Order now
        </Label>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Lessons: a course path beside a lesson being answered.               */
/* ------------------------------------------------------------------ */

const NODES: Array<[number, number]> = [
  [100, 44],
  [70, 84],
  [100, 124],
  [130, 164],
  [100, 204],
];

const ANSWERS = ["Buenos días, ¿cómo estás?", "Buenas noches, ¿qué tal?", "Hola, ¿dónde estás?"];

function LessonsScene() {
  return (
    <>
      <g className="pv-in" style={d(0)}>
        <Label x={28} y={26} size={6} mono>
          UNIT 2 · GREETINGS
        </Label>
        <path
          d={`M${NODES.map(([x, y]) => `${x} ${y}`).join(" L")}`}
          stroke={LINE_STRONG}
          strokeWidth={2}
          strokeDasharray="3 4"
          fill="none"
        />
      </g>
      {NODES.map(([x, y], i) => (
        <g key={i} className="pv-in" style={d(0.1 + i * 0.08)}>
          {i < 2 && (
            <>
              <circle cx={x} cy={y} r={14} fill={EMBER} />
              <Check cx={x} cy={y} r={7} fill={EMBER} />
            </>
          )}
          {i === 2 && (
            <>
              <circle className="pv-pulse" cx={x} cy={y} r={14} fill="none" stroke={EMBER} />
              <circle cx={x} cy={y} r={14} fill={PANEL_2} stroke={EMBER} strokeWidth={2} />
              <path d={`M${x - 3} ${y - 5} L${x + 5} ${y} L${x - 3} ${y + 5} Z`} fill={EMBER} />
            </>
          )}
          {i > 2 && (
            <>
              <circle cx={x} cy={y} r={14} fill={PANEL_2} stroke={LINE_STRONG} />
              <rect x={x - 4} y={y - 1} width={8} height={6} rx={1.5} fill="rgb(255 255 255 / 0.25)" />
              <path d={`M${x - 2.3} ${y - 1} v-2 a2.3 2.3 0 0 1 4.6 0 v2`} stroke="rgb(255 255 255 / 0.25)" fill="none" />
            </>
          )}
        </g>
      ))}
      <g className="pv-s5">
        <rect x={120} y={112} width={42} height={16} rx={8} fill={MOSS} />
        <Label x={141} y={123} size={6.5} anchor="middle" fill={INK} weight={700}>
          +10 XP
        </Label>
      </g>

      {/* The lesson */}
      <g className="pv-in" style={d(0.2)}>
        <Window x={186} y={16} w={198} h={218} label="lesson 3 of 5" />
        <rect x={198} y={42} width={140} height={6} rx={3} fill={FAINT} />
        <rect x={198} y={42} width={70} height={6} rx={3} fill={EMBER} />
        <circle cx={352} cy={45} r={3} fill={EMBER} />
        <Label x={358} y={47.5} size={6} fill={PAPER} mono>
          7
        </Label>
        <Label x={198} y={68} size={6} mono>
          TRANSLATE THIS SENTENCE
        </Label>
        <Label x={198} y={84} size={9.5} fill={PAPER} weight={600}>
          Good morning, how are you?
        </Label>
        {ANSWERS.map((answer, i) => (
          <g key={answer}>
            <rect x={198} y={96 + i * 28} width={174} height={22} rx={6} fill={PANEL_2} stroke={LINE} />
            <Label x={208} y={110 + i * 28} size={7} fill={PAPER}>
              {answer}
            </Label>
          </g>
        ))}
      </g>
      <g className="pv-s4" style={v({ "--pv-from": "0px" })}>
        <rect x={268} y={42} width={35} height={6} rx={3} fill={EMBER} />
      </g>
      <g className="pv-s2" style={v({ "--pv-from": "0px" })}>
        <rect x={198} y={96} width={174} height={22} rx={6} fill="rgb(255 176 32 / 0.08)" stroke={EMBER} />
        <Label x={208} y={110} size={7} fill={PAPER}>
          {ANSWERS[0]}
        </Label>
      </g>
      <g className="pv-s3" style={v({ "--pv-from": "0px" })}>
        <rect x={198} y={96} width={174} height={22} rx={6} fill="#1d2b24" stroke={MOSS} />
        <Label x={208} y={110} size={7} fill={PAPER}>
          {ANSWERS[0]}
        </Label>
        <Check cx={360} cy={107} r={5} />
      </g>
      <g className="pv-s4" style={v({ "--pv-from": "10px" })}>
        <rect x={187} y={190} width={196} height={43} rx={0} fill="rgb(126 226 168 / 0.1)" />
        <Check cx={204} cy={211} r={7} />
        <Label x={218} y={208} size={8} fill={MOSS} weight={600}>
          Nice work!
        </Label>
        <Label x={218} y={218} size={6}>
          Lesson complete · streak 7 days
        </Label>
        <rect x={322} y={200} width={50} height={20} rx={10} fill={MOSS} />
        <Label x={347} y={213} size={6.5} anchor="middle" fill={INK} weight={600}>
          Continue
        </Label>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Media: a browse screen; genre picks change, rows of titles glide.    */
/* ------------------------------------------------------------------ */

const POSTER_TONES = [
  ["#ffb020", "#7a3a12"],
  ["#7ee2a8", "#1d4a3a"],
  ["#8f7cff", "#2c2460"],
  ["#ff6b81", "#5c1a2c"],
  ["#5ec8ff", "#163c5c"],
  ["#c9b38a", "#3d3528"],
];

const GENRES = ["Trending", "Action", "Comedy", "Drama", "Sci-fi", "Horror"];

function MediaScene({ id }: { id: string }) {
  const wide = (i: number, x: number) => (
    <g key={`${i}-${x}`}>
      <rect x={x} y={78} width={96} height={56} rx={6} fill={`url(#${id}-poster-${i % POSTER_TONES.length})`} />
      <rect x={x} y={78} width={96} height={56} rx={6} fill="none" stroke={LINE} />
      <Skeleton x={x + 7} y={122} w={[46, 38, 54, 42, 36, 50][i % 6]!} fill="rgb(255 255 255 / 0.55)" />
      {i % 3 === 0 && (
        <>
          <rect x={x + 74} y={83} width={17} height={9} rx={2.5} fill="rgb(13 13 15 / 0.6)" />
          <Label x={x + 82.5} y={89.6} size={5} anchor="middle" fill={PAPER} mono>
            HD
          </Label>
        </>
      )}
    </g>
  );
  const tall = (i: number, x: number) => (
    <g key={`${i}-${x}`}>
      <rect x={x} y={164} width={52} height={64} rx={6} fill={`url(#${id}-poster-${(i + 3) % POSTER_TONES.length})`} />
      <rect x={x} y={164} width={52} height={64} rx={6} fill="none" stroke={LINE} />
      <Skeleton x={x + 6} y={216} w={[30, 24, 36, 28][i % 4]!} h={3} fill="rgb(255 255 255 / 0.5)" />
    </g>
  );

  return (
    <>
      <defs>
        {POSTER_TONES.map(([from, to], i) => (
          <linearGradient key={i} id={`${id}-poster-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} stopOpacity={0.55} />
            <stop offset="1" stopColor={to} stopOpacity={0.55} />
          </linearGradient>
        ))}
        <clipPath id={`${id}-rows`}>
          <rect x={17} y={70} width={366} height={165} />
        </clipPath>
      </defs>

      <g className="pv-in" style={d(0)}>
        <Window x={16} y={14} w={368} h={222} label="browse" />
        {GENRES.map((genre, i) => (
          <g key={genre}>
            <rect x={28 + i * 54} y={40} width={48} height={14} rx={7} fill={FAINT} />
            <Label x={52 + i * 54} y={49.5} size={6} anchor="middle" fill={MIST}>
              {genre}
            </Label>
          </g>
        ))}
        <rect className="pv-hop" style={v({ "--pv-step": "54px" })} x={28} y={40} width={48} height={14} rx={7} fill="rgb(255 176 32 / 0.22)" stroke="rgb(255 176 32 / 0.5)" />
        <Label x={28} y={72} size={7} fill={PAPER} weight={600}>
          Trending now
        </Label>
        <Label x={28} y={158} size={7} fill={PAPER} weight={600}>
          Because you watched
        </Label>
      </g>

      <g clipPath={`url(#${id}-rows)`}>
        <g className="pv-in" style={d(0.15)}>
          <g className="pv-scroll-x" style={v({ "--pv-dist": "-624px", "--pv-dur": "32s" })}>
            {Array.from({ length: 10 }, (_, i) => wide(i % 6, 28 + i * 104))}
          </g>
        </g>
        <g className="pv-in" style={d(0.25)}>
          <g className="pv-scroll-x" style={v({ "--pv-dist": "-464px", "--pv-dur": "26s", "--pv-dir": "reverse" })}>
            {Array.from({ length: 16 }, (_, i) => tall(i % 8, -30 + i * 58))}
          </g>
        </g>
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ */

/** view-transition name shared by a project's card visual and its case-study hero. */
export const projectMorphName = (slug: string) => `project-${slug}`;
/** view-transition name shared by a project's whole card and its whole case-study page. */
export const projectSheetName = (slug: string) => `project-sheet-${slug}`;

export function ProjectVisual({
  project,
  variant,
  className,
}: {
  project: Pick<Project, "slug" | "title" | "visual">;
  variant: "card" | "hero";
  className?: string;
}) {
  const id = `pv-${project.slug}-${variant}`;
  const scenes: Record<ProjectVisualKind, ReactNode> = {
    dashboard: <DashboardScene label={project.title.toLowerCase()} />,
    agent: <AgentScene />,
    map: <MapScene />,
    mobile: <MobileScene id={id} />,
    layers: <LayersScene />,
    lessons: <LessonsScene />,
    media: <MediaScene id={id} />,
  };

  return (
    <VisualFrame intro={variant === "hero" ? "none" : "inview"} className={cn("pv absolute inset-0 overflow-hidden", className)}>
      <div className="pv-backdrop absolute inset-0" />
      <div className="grid-lines absolute inset-0 opacity-60" />
      <svg
        className="pv-stage absolute inset-0 size-full"
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        data-kind={project.visual}
      >
        {scenes[project.visual]}
      </svg>
    </VisualFrame>
  );
}
