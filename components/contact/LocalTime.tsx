"use client";

import { useSyncExternalStore } from "react";

import { TIME_ZONE } from "@/lib/site";

const format = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE.id });

// Re-reads the clock every 30 seconds; renders a placeholder on the server, so there's no hydration mismatch.
const subscribe = (callback: () => void) => {
  const id = window.setInterval(callback, 30_000);
  return () => window.clearInterval(id);
};
const getTime = () => format.format(new Date());

export function LocalTime({ place }: { place?: string | null }) {
  const time = useSyncExternalStore(subscribe, getTime, () => null);
  return (
    <span suppressHydrationWarning>
      {time ?? "--:--"} {place ? `in ${place} · ` : ""}
      {TIME_ZONE.label}
    </span>
  );
}
