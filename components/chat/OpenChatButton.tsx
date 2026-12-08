"use client";

import type { ReactNode } from "react";

import { useChat } from "./ChatProvider";

/** Opens the AI chat with the input focused. */
export function OpenChatButton({ className, children }: { className?: string; children: ReactNode }) {
  const { openAndFocus } = useChat();
  return (
    <button type="button" onClick={() => openAndFocus()} className={className}>
      {children}
    </button>
  );
}
