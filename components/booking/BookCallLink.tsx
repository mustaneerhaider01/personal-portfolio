"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";

import { CALENDLY_URL } from "@/lib/site";

/**
 * "Book a call" links open Calendly as a popup over the page (Calendly's popup embed).
 * The widget script loads on first hover or click, not with the page. It's still a real
 * link: Ctrl/⌘-click, middle-click or a failed script load simply open Calendly itself.
 */

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (options: { url: string }) => void;
      initInlineWidget: (options: { url: string; parentElement: HTMLElement; resize?: boolean }) => void;
    };
  }
}

const WIDGET = "https://assets.calendly.com/assets/external/widget";
// Calendly's default light theme; only the cookie banner is hidden.
export const POPUP_URL = `${CALENDLY_URL}?hide_gdpr_banner=1`;

let loading: Promise<void> | null = null;

export function loadCalendly(): Promise<void> {
  if (window.Calendly) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${WIDGET}.css`;
    document.head.append(css);
    const script = document.createElement("script");
    script.src = `${WIDGET}.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Calendly failed to load"));
    };
    document.head.append(script);
  });
  return loading;
}

/** Open the booking popup (from code, e.g. the search palette). */
export async function openBooking() {
  try {
    await loadCalendly();
    window.Calendly?.initPopupWidget({ url: POPUP_URL });
  } catch {
    window.location.assign(CALENDLY_URL);
  }
}

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel">;

export function BookCallLink({ onClick, onPointerEnter, children, ...props }: Props) {
  return (
    <a
      {...props}
      href={CALENDLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        void loadCalendly().catch(() => {});
      }}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        void openBooking();
      }}
    >
      {children}
    </a>
  );
}
