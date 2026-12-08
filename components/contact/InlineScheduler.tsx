"use client";

import { CalendarDays, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";

import { loadCalendly, POPUP_URL } from "@/components/booking/BookCallLink";
import { CALENDLY_URL } from "@/lib/site";

/** "Prefer to pick a time now?" card: expands Calendly's scheduler in place. */
export function InlineScheduler() {
  const [status, setStatus] = useState<"idle" | "loading" | "open">("idle");
  const hostRef = useRef<HTMLDivElement>(null);

  const show = async () => {
    setStatus("loading");
    try {
      await loadCalendly();
      const host = hostRef.current;
      if (!host || !window.Calendly) throw new Error("Calendly unavailable");
      host.replaceChildren();
      window.Calendly.initInlineWidget({ url: POPUP_URL, parentElement: host, resize: true });
      setStatus("open");
    } catch {
      window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
      setStatus("idle");
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-ink-2 p-6 @2xl:p-7" data-testid="inline-scheduler">
      <div className="flex flex-col gap-5 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <div>
          <p className="flex items-center gap-2.5 font-display text-xl font-semibold @2xl:text-2xl">
            <CalendarDays className="size-5 text-ember" aria-hidden /> Prefer to pick a time now?
          </p>
          <p className="mt-2 text-sm text-mist @2xl:text-base">
            Free 30-minute discovery call. Choose a slot that works for your time zone.
          </p>
        </div>
        {status !== "open" && (
          <button
            type="button"
            onClick={show}
            disabled={status === "loading"}
            className="btn-primary shrink-0 px-6 py-3.5"
          >
            {status === "loading" && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            Show available times
          </button>
        )}
      </div>
      <div
        ref={hostRef}
        aria-live="polite"
        className={status === "idle" ? "hidden" : "mt-6 min-h-170 overflow-hidden rounded-2xl bg-white"}
      />
    </div>
  );
}
