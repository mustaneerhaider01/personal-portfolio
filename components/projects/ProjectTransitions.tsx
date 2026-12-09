"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

import { jumpTo } from "@/lib/smooth-scroll";

/**
 * Opening and closing a case study as one card growing into the page and shrinking back.
 * The animation itself is React <ViewTransition> (names on ProjectCard and the project page,
 * CSS in the "Opening a case study" block of app/globals.css). These helpers make the way
 * back line up:
 *
 *   <WorkReturn>   on the home page. Remembers where the page was scrolled when a card was
 *                  opened; when a case study is closed, puts the page back there before the
 *                  transition captures it, so the page shrinks into its own card.
 *   <ProjectBack>  on a case study. Browser Back to the home page is a popstate, which React
 *                  never animates, so it is replayed as a "project-close" navigation instead.
 *                  Links marked [data-project-back] (the Work breadcrumb, "All work") close too.
 *   <ProjectTransitions>  in the site layout, so the Back listener is in place before Next's.
 */

const OPENED = "project-opened"; // { slug, y }: the card last opened and the scroll position then
const CLOSING = "project-closing"; // slug of the case study being closed

type Opened = { slug: string; y: number };

const read = <T,>(key: string): T | null => {
  try {
    const value = sessionStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private modes); the page just won't restore its position.
  }
};

const slugOf = (href: string) => new URL(href, location.href).pathname.match(/^\/projects\/([^/]+)/)?.[1];

export function WorkReturn() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("#work a[href^='/projects/']");
      const slug = link instanceof HTMLAnchorElement ? slugOf(link.href) : undefined;
      if (slug) write(OPENED, { slug, y: window.scrollY } satisfies Opened);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Runs in the commit, before the view transition snapshots the page.
  useLayoutEffect(() => {
    const slug = read<string>(CLOSING);
    if (!slug) return;
    sessionStorage.removeItem(CLOSING);
    const opened = read<Opened>(OPENED);
    if (opened?.slug === slug) return jumpTo(opened.y);
    // Arrived on the case study some other way: centre its card.
    const card = document.querySelector(`#work a[href='/projects/${CSS.escape(slug)}']`)?.closest("article");
    if (!card) return;
    const box = card.getBoundingClientRect();
    jumpTo(Math.max(0, window.scrollY + box.top - (window.innerHeight - box.height) / 2));
  }, []);

  return null;
}

/** The open case study, while one is mounted: its slug and how to close it. */
let open: { slug: string; close: (href: string) => void } | null = null;

/*
 * Browser Back from a case study to the home page. Registered when this module loads, during
 * hydration, so it runs before Next's own popstate listener (added in an effect afterwards):
 * Next would otherwise render the home page synchronously, unmounting the case study first.
 */
if (typeof window !== "undefined") {
  window.addEventListener(
    "popstate",
    (event) => {
      if (!open || location.pathname !== "/" || !event.state?.__NA) return;
      event.stopImmediatePropagation();
      const { slug, close } = open;
      write(CLOSING, slug);
      const href = location.pathname + location.search + location.hash;
      // Outside the popstate event, so React treats it as a normal (animated) navigation.
      setTimeout(() => close(href), 0);
    },
    true,
  );
}

export function ProjectBack({ slug }: { slug: string }) {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/");
    open = { slug, close: (href) => router.replace(href, { scroll: false, transitionTypes: ["project-close"] }) };

    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.("a[data-project-back]")) write(CLOSING, slug);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      open = null;
      document.removeEventListener("click", onClick, true);
    };
  }, [router, slug]);

  return null;
}

/** Mounted once in the site layout, so this module (and its popstate listener) loads with the page. */
export function ProjectTransitions() {
  return null;
}
