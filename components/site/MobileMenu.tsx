import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";

import { BookCallLink } from "@/components/booking/BookCallLink";
import type { SiteContent } from "@/lib/content";
import { BOOK_CALL_LABEL } from "@/lib/copy";
import { NAV_ITEMS } from "@/lib/site";
import { pad2 } from "@/lib/utils";

import { SocialIcon } from "./SocialIcon";

/**
 * Full-screen menu below 768px, opened by the Header's toggle. It grows out of the
 * toggle as a circle (--menu-x / --menu-y); styles are in the "Mobile menu" block
 * of app/globals.css.
 */
export function MobileMenu({
  ref,
  firstLinkRef,
  open,
  everOpened,
  activeId,
  socials,
  onClose,
}: {
  ref: Ref<HTMLDivElement>;
  firstLinkRef: Ref<HTMLAnchorElement>;
  open: boolean;
  everOpened: boolean;
  activeId: string | null;
  socials: SiteContent["socials"];
  onClose: () => void;
}) {
  return (
    <div
      ref={ref}
      id="mobile-menu"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      data-state={open ? "open" : "closed"}
      data-ever-opened={everOpened ? "" : undefined}
      className="mobile-menu site-header scrollbar-none fixed top-0 left-0 z-45 flex h-dvh flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-ink px-6 pt-[calc(var(--header-h)+2rem)] pb-[max(2.5rem,env(safe-area-inset-bottom))] @3xl:hidden"
    >
      {/* Corner glow, clipped to the menu so it never creates sideways scroll. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 size-112 rounded-full bg-[radial-gradient(circle,rgba(255,176,32,0.14),transparent_65%)]" />
      </div>
      <nav aria-label="Mobile" className="relative flex flex-1 flex-col justify-center">
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item, index) => (
            <li key={item.id} className="menu-item" style={{ "--i": index }}>
              <Link
                ref={index === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={onClose}
                aria-current={activeId === item.id ? "true" : undefined}
                className="group flex items-baseline gap-4 py-3 text-paper"
              >
                <span className="menu-item-index w-6 font-mono text-xs text-ember">{pad2(index + 1)}</span>
                <span className="menu-item-mask">
                  <span className="menu-item-label font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight transition-colors duration-300 group-hover:text-ember">
                    {item.label}
                  </span>
                </span>
                <ArrowUpRight
                  className="menu-item-arrow ml-auto size-5 self-center text-dim transition-colors group-hover:text-ember"
                  aria-hidden
                />
              </Link>
              <span className="menu-item-rule" aria-hidden />
            </li>
          ))}
        </ul>
      </nav>

      <div className="menu-footer relative space-y-4" style={{ "--i": NAV_ITEMS.length }}>
        <BookCallLink
          onClick={onClose}
          className="btn w-full bg-ember py-3.5 text-ink shadow-[0_10px_40px_-12px_rgba(255,176,32,0.6)] hover:bg-paper"
        >
          {BOOK_CALL_LABEL} <ArrowUpRight className="size-4" aria-hidden />
        </BookCallLink>
        <div className="flex items-center justify-between pt-2">
          <p className="font-mono text-[0.68rem] tracking-[0.14em] text-dim uppercase">Free · 30 minutes</p>
          {socials.length > 0 && (
            <ul className="flex gap-1">
              {socials.map((social) => (
                <li key={social._id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.title}
                    className="grid size-10 place-items-center rounded-full text-mist transition-colors hover:text-ember"
                  >
                    <SocialIcon title={social.title} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
