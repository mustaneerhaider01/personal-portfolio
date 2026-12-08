"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useChat } from "./ChatProvider";

/**
 * Floating avatar fixed to the bottom-right of every page; opens the AI chat.
 * Sizes follow the reference: 57px avatar with a 1px ring, 12px status dot on the rim, quick pulse glow (12px → 30px).
 */
export function ChatLauncher({ label, children }: { label: string; children: ReactNode }) {
  const { open, openAndFocus } = useChat();
  return (
    <button
      type="button"
      onClick={() => openAndFocus()}
      aria-label={label}
      aria-expanded={open}
      aria-controls="chat-panel"
      inert={open}
      data-testid="chat-launcher"
      data-cursor-label="Ask"
      data-state={open ? "hidden" : "visible"}
      className={cn(
        "group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 size-12 rounded-full md:right-6 md:bottom-[max(1.5rem,env(safe-area-inset-bottom))] md:size-14",
        "transition-[opacity,transform,translate,scale] duration-300 ease-out-expo motion-reduce:transition-none",
        open ? "pointer-events-none scale-75 opacity-0" : "scale-100 opacity-100 hover:scale-105",
      )}
    >
      <span className="relative block size-full overflow-hidden rounded-full border border-[#4c3d23] bg-ink-3 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] transition-colors duration-300 group-hover:border-[#dead55]">
        {children}
      </span>
      {/* Status dot: 12px gold with a 2px dark border, pulsing with Tailwind's animate-ping (as on the reference). */}
      <span aria-hidden className="pointer-events-none absolute -top-0.5 -right-0.5 flex size-4">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#dead55] opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-4 rounded-full border-2 border-ink bg-[#dead55]" />
      </span>
      {/* Hover / focus hint on pointer devices */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-[calc(100%+0.75rem)] hidden -translate-y-1/2 translate-x-1 rounded-full border border-line-strong bg-ink-2/95 px-3 py-1.5 text-sm whitespace-nowrap text-paper opacity-0 backdrop-blur transition-[opacity,transform,translate,scale] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block"
      >
        Ask my AI
      </span>
    </button>
  );
}
