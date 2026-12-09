"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";

import type { ServiceIcon } from "@/lib/site";
import { cn, pad2 } from "@/lib/utils";

import { DECK } from "./HeroScenes";

/**
 * Hero service deck: the illustrated services as a stack of cards. The front card plays a
 * small illustrated scene of the service; the cards behind peek out above it. The
 * deck advances on its own (synced to the progress line under the active tab),
 * pauses on hover, focus, off-screen and in background tabs, and can be driven
 * with the tabs (arrow keys too) or by clicking a card that peeks out.
 *
 * The stack tilts and layers drift with the eased pointer position the hero
 * background writes (--hero-px / --hero-py), so this component never re-renders on
 * pointer moves. With reduced motion it neither advances nor animates.
 * Card text and scenes live in HeroScenes.tsx; links go to each service's page.
 * Styles: "Home hero" block at the end of app/globals.css.
 */

export type HeroCard = { icon: ServiceIcon; href: string };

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

export function HeroServices({ cards: links, className }: { cards: HeroCard[]; className?: string }) {
  const cards = links.flatMap((link) => {
    const card = DECK[link.icon];
    return card ? [{ ...card, ...link }] : [];
  });
  const [{ active, prev }, setState] = useState({ active: 0, prev: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, () => false);
  const hidden = useSyncExternalStore(subscribeVisibility, getHidden, () => false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  const n = cards.length;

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
      data-active={cards[active]?.icon}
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
        {cards.map((card, index) => {
          const pos = (index - active + n) % n;
          const from = (index - prev + n) % n;
          const front = pos === 0;
          return (
            <div key={card.icon} data-pos={pos} data-from={from} data-card={card.icon} className="hero-card">
              <article
                id={`${baseId}-panel-${card.icon}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${card.icon}`}
                aria-hidden={!front}
                inert={!front}
                className={cn(
                  "hero-card__body flex h-full flex-col overflow-hidden rounded-[1.25rem] border bg-ink-2 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)] transition-colors duration-500",
                  // Only the front card is outlined in ember; the ones behind stay grey.
                  front ? "border-ember/30" : "border-line-strong",
                )}
              >
                <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4 @md:px-5">
                  <span className="font-mono text-[0.68rem] text-ember">{pad2(index + 1)}</span>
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
                    data-scene={card.icon}
                    className="hero-scene relative h-full overflow-hidden rounded-xl border border-line bg-ink"
                  >
                    <card.Scene />
                  </div>
                </div>

                <div className="flex shrink-0 items-end justify-between gap-4 border-t border-line px-4 py-3.5 @md:px-5">
                  <p className="max-w-[40ch] text-[0.8rem] leading-snug text-mist @md:text-sm">{card.blurb}</p>
                  <Link
                    href={card.href}
                    className="group/link inline-flex shrink-0 items-center gap-1 text-sm font-medium text-paper transition-colors hover:text-ember"
                  >
                    Explore
                    <span className="sr-only"> {card.title}</span>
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

      <div
        role="tablist"
        aria-label="Services"
        className="mt-4 grid gap-2"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {cards.map((card, index) => {
          const selected = index === active;
          return (
            <button
              key={card.icon}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`${baseId}-tab-${card.icon}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${card.icon}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={cn(
                "relative flex items-center gap-2 overflow-hidden rounded-full border px-3 py-2 font-mono text-[0.64rem] tracking-[0.14em] uppercase transition-colors",
                selected
                  ? "border-ember/40 bg-ember/7 text-paper"
                  : "border-line text-dim hover:border-line-strong hover:text-mist",
              )}
            >
              <span className={selected ? "text-ember" : undefined}>{pad2(index + 1)}</span>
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
