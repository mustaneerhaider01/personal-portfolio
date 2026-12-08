"use client";

import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

import { openCommandPalette, useIsMac } from "./shortcut";

/** Header button that opens the palette: a pill with the shortcut, or an icon on small screens. */
export function SearchTrigger({ className }: { className?: string }) {
  const isMac = useIsMac();
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label="Search"
      aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
      data-testid="search-trigger"
      className={cn(
        "group flex h-10 items-center gap-2 rounded-full border border-line-strong text-mist transition-colors hover:border-ember/60 hover:text-paper",
        "w-10 justify-center @2xl:w-auto @2xl:px-3.5",
        className,
      )}
    >
      <Search className="size-4" aria-hidden />
      <kbd className="hidden font-mono text-[0.7rem] tracking-wide @2xl:inline">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
    </button>
  );
}
