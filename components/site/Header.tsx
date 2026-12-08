"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { AvailabilityDot } from "@/components/ui/AvailabilityDot";
import type { SiteContent } from "@/lib/content";
import { AVAILABILITY } from "@/lib/copy";
import { NAV_ITEMS } from "@/lib/site";
import { cn, pad2 } from "@/lib/utils";

import { MobileMenu } from "./MobileMenu";

export function Header({
  name,
  socials,
  available,
}: {
  name: string;
  socials: SiteContent["socials"];
  /** Shows the availability chip next to the name. */
  available: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const activeId = pathname === "/" ? active : pathname === "/contact" ? "contact" : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section in view (home page only).
  useEffect(() => {
    if (pathname !== "/") return;
    const sections = NAV_ITEMS.filter((item) => item.href.startsWith("/#"))
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  // Full-screen menu: lock scroll, close on Escape or when the layout widens, manage focus.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 48rem)");
    const onWide = () => wide.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus({ preventScroll: true }), 350);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      window.clearTimeout(focusTimer);
    };
  }, [menuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <>
      <header
        className={cn(
          // Transparent and roomy at the top of the page; once scrolled it shrinks to --header-h
          // (3rem row + 2 × 0.625rem) and gains a frosted background and bottom border.
          "site-header fixed top-0 left-0 transition-[background-color,border-color,backdrop-filter,padding,right] duration-500 ease-out-expo motion-reduce:transition-none",
          // Above the open menu so the close button stays reachable.
          menuOpen ? "z-46" : "z-40",
          scrolled ? "py-2.5" : "py-4 @2xl:py-5",
          !menuOpen && scrolled
            ? "border-b border-line bg-ink/75 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent",
        )}
      >
        <div className="container-page flex h-12 items-center gap-4">
          <Link
            href="/"
            className={cn(
              "shrink-0 font-display text-[1.2rem] leading-none font-semibold tracking-[-0.03em] transition-[color,opacity] duration-300 hover:text-ember",
              menuOpen && "pointer-events-none opacity-0",
            )}
            aria-label={`${name}, home`}
            tabIndex={menuOpen ? -1 : undefined}
          >
            {name}
            <span aria-hidden className="text-ember">
              .
            </span>
          </Link>
          {/* Status chip: only on wide screens; below 1280px the nav needs the room. */}
          <p
            className={cn(
              "chip hidden shrink-0 border-line-strong py-1 pr-2.5 pl-2 text-[0.7rem] text-paper/80 transition-opacity duration-300 @7xl:inline-flex",
              menuOpen && "opacity-0",
            )}
          >
            <AvailabilityDot available={available} className="size-1.5" />
            {available ? AVAILABILITY.available : AVAILABILITY.booked}
          </p>

          <nav aria-label="Primary" className="hidden @3xl:flex @3xl:flex-1 @3xl:justify-center">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item, index) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={activeId === item.id ? "true" : undefined}
                    className={cn(
                      "group flex items-baseline gap-1.5 rounded-full px-2.5 py-2 text-sm transition-colors @5xl:px-3",
                      activeId === item.id ? "text-paper" : "text-mist hover:text-paper",
                    )}
                  >
                    <span
                      className={cn(
                        "hidden font-mono text-[0.65rem] transition-colors @5xl:inline",
                        activeId === item.id ? "text-ember" : "text-dim group-hover:text-ember",
                      )}
                    >
                      {pad2(index + 1)}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 @5xl:ml-0">
            <div
              className={cn(
                "flex items-center gap-2 transition-opacity duration-300",
                menuOpen && "pointer-events-none invisible opacity-0",
              )}
            >
              <SearchTrigger className="hidden @5xl:flex" />
              <BookCallLink className="btn-primary hidden py-2.5 @3xl:inline-flex">Book a call</BookCallLink>
            </div>

            {/* Two lines: slide together, then rotate into an X (and back in reverse). */}
            <button
              ref={toggleRef}
              type="button"
              className="group relative -mr-2 grid size-11 place-items-center text-paper @3xl:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => {
                // The menu grows out of (and back into) the toggle as a circle.
                const rect = toggleRef.current?.getBoundingClientRect();
                const menu = menuRef.current;
                if (rect && menu) {
                  const menuRect = menu.getBoundingClientRect();
                  menu.style.setProperty("--menu-x", `${rect.left + rect.width / 2 - menuRect.left}px`);
                  menu.style.setProperty("--menu-y", `${rect.top + rect.height / 2}px`);
                }
                setEverOpened(true);
                setMenuOpen((value) => !value);
              }}
              data-state={menuOpen ? "open" : "closed"}
              data-testid="menu-toggle"
            >
              <span className="menu-icon" aria-hidden>
                <span className="menu-icon-line">
                  <span className="menu-icon-bar" />
                </span>
                <span className="menu-icon-line">
                  <span className="menu-icon-bar" />
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        ref={menuRef}
        firstLinkRef={firstLinkRef}
        open={menuOpen}
        everOpened={everOpened}
        activeId={activeId}
        socials={socials}
        onClose={close}
      />
    </>
  );
}
