"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

import { SERVICE_SLUGS, type ServiceIcon } from "@/lib/site";
import { cn } from "@/lib/utils";

import { AgentScene, AppsScene, RagScene } from "./HeroScenes";

/**
 * Hero service deck: the three services as a stack of cards. The front card plays a
 * small illustrated scene of the service; the cards behind peek out above it. The
 * deck advances on its own (synced to the progress line under the active tab),
 * pauses on hover, focus, off-screen and in background tabs, and can be driven
 * with the tabs (arrow keys too) or by clicking a card that peeks out.
 *
 * The stack tilts and layers drift with the eased pointer position the hero
 * background writes (--hero-px / --hero-py), so this component never re-renders on
 * pointer moves. With reduced motion it neither advances nor animates.
 * Styles: "Home hero" block at the end of app/globals.css.
 */

type Card = {
  id: ServiceIcon;
  tab: string;
  title: string;
  tag: string;
  blurb: string;
  /** What the scene shows, for screen readers. */
  description: string;
  Scene: () => ReactNode;
};

const CARDS: Card[] = [
  {
    id: "apps",
    tab: "Apps",
    title: "Web & mobile apps",
    tag: "Next.js · React Native",
    blurb: "One product on the web, iOS and Android, with auth, payments and the backend done properly.",
    description:
      "Illustration: a food delivery product. A web dispatch map shows the courier riding to the customer, while the customer's phone shows the order arriving in 8 minutes, paid with Apple Pay, and a push notification that the courier is close.",
    Scene: AppsScene,
  },
  {
    id: "agent",
    tab: "Agents",
    title: "AI agents",
    tag: "MCP · OAuth",
    blurb: "Agents that act through your own APIs and tools, with scoped access and your sign-off where it matters.",
    description:
      "Illustration: a customer emails support that her mug arrived cracked. A support agent looks up the order in Shopify, checks the refund policy, holds the Stripe refund until you approve it, then replies to the customer.",
    Scene: AgentScene,
  },
  {
    id: "rag",
    tab: "RAG",
    title: "RAG assistants",
    tag: "Your docs · cited",
    blurb: "Answers drawn from your own documents and data, with every claim linked to the page it came from.",
    description:
      "Illustration: an HR assistant searches 12,480 chunks of company documents, finds the closest passages, and answers whether contractors can expense a home-office chair, citing the expense policy and the finance FAQ.",
    Scene: RagScene,
  },
];

/** How long each card stays in front when the deck advances on its own. */
const DWELL_MS = 6500;

const subscribeReduced = (callback: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const getReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const subscribeVisibility = (callback: () => void) => {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
};
const getHidden = () => document.hidden;

export function HeroServices({ className }: { className?: string }) {
  const [{ active, prev }, setState] = useState({ active: 0, prev: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);
  const hidden = useSyncExternalStore(subscribeVisibility, getHidden, () => false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  const n = CARDS.length;

  // Off-screen pause. A callback ref keeps the observer tied to the node's lifetime.
  const observe = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: 0.2,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const select = (index: number) => setState((s) => (s.active === index ? s : { active: index, prev: s.active }));
  const playing = !reduced && !hovered && !focused && inView && !hidden;

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % n,
      ArrowDown: (index + 1) % n,
      ArrowLeft: (index - 1 + n) % n,
      ArrowUp: (index - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      ref={observe}
      role="group"
      aria-label="What I build"
      data-testid="hero-services"
      data-active={CARDS[active]?.id}
      data-playing={playing}
      className={cn("hero-deck", className)}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="hero-deck__stage">
        {CARDS.map((card, index) => {
          const pos = (index - active + n) % n;
          const from = (index - prev + n) % n;
          const front = pos === 0;
          return (
            <div key={card.id} data-pos={pos} data-from={from} data-card={card.id} className="hero-card">
              <article
                id={`${baseId}-panel-${card.id}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${card.id}`}
                aria-hidden={!front}
                inert={!front}
                className="hero-card__body flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-ember/30 bg-ink-2 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)]"
              >
                <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4 @md:px-5">
                  <span className="font-mono text-[0.68rem] text-ember">{String(index + 1).padStart(2, "0")}</span>
                  <p className="min-w-0 flex-1 truncate font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-paper">
                    {card.title}
                  </p>
                  <span className="hidden shrink-0 rounded-full border border-line-strong px-2.5 py-1 font-mono text-[0.58rem] tracking-[0.12em] text-mist uppercase @md:inline">
                    {card.tag}
                  </span>
                </div>

                <div className="relative min-h-0 flex-1 p-3 @md:p-4">
                  <p className="sr-only">{card.description}</p>
                  <div
                    aria-hidden
                    data-scene={card.id}
                    className="hero-scene relative h-full overflow-hidden rounded-xl border border-line bg-ink"
                  >
                    <card.Scene />
                  </div>
                </div>

                <div className="flex shrink-0 items-end justify-between gap-4 border-t border-line px-4 py-3.5 @md:px-5">
                  <p className="max-w-[40ch] text-[0.8rem] leading-snug text-mist @md:text-sm">{card.blurb}</p>
                  <Link
                    href={`/services/${SERVICE_SLUGS[card.id]}`}
                    className="group/link inline-flex shrink-0 items-center gap-1 text-sm font-medium text-paper transition-colors hover:text-ember"
                  >
                    Explore<span className="sr-only"> {card.title}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                    />
                  </Link>
                </div>
              </article>
              {/* Shade for the cards behind; also the click target that brings one forward. */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                className="hero-card__shade"
                onClick={() => select(index)}
              />
            </div>
          );
        })}
      </div>

      <div role="tablist" aria-label="Services" className="mt-4 grid grid-cols-3 gap-2">
        {CARDS.map((card, index) => {
          const selected = index === active;
          return (
            <button
              key={card.id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`${baseId}-tab-${card.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${card.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={cn(
                "relative flex items-center gap-2 overflow-hidden rounded-full border px-3 py-2 font-mono text-[0.64rem] tracking-[0.14em] uppercase transition-colors",
                selected
                  ? "border-ember/40 bg-ember/[0.07] text-paper"
                  : "border-line text-dim hover:border-line-strong hover:text-mist",
              )}
            >
              <span className={selected ? "text-ember" : undefined}>{String(index + 1).padStart(2, "0")}</span>
              {card.tab}
              {selected && !reduced && (
                <span
                  key={`${active}-${prev}`}
                  aria-hidden
                  className="hero-deck__progress"
                  style={{ animationDuration: `${DWELL_MS}ms`, animationPlayState: playing ? "running" : "paused" }}
                  onAnimationEnd={() => select((active + 1) % n)}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
