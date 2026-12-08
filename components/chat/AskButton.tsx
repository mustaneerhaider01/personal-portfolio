"use client";

import type { ReactNode } from "react";

import { useChat } from "./ChatProvider";

/** Opens the AI chat and sends a prepared question. */
export function AskButton({ question, className, children }: { question: string; className?: string; children: ReactNode }) {
  const { ask } = useChat();
  return (
    <button type="button" onClick={() => ask(question)} className={className}>
      {children}
    </button>
  );
}
