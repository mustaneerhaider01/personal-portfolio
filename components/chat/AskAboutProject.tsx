"use client";

import { useChat } from "./ChatProvider";

export function AskAboutProject({ title }: { title: string }) {
  const { ask } = useChat();
  return (
    <button
      type="button"
      onClick={() => ask(`Tell me more about the ${title} project. What was challenging, and what did it involve?`)}
      className="text-left text-sm text-paper/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember"
    >
      Ask the AI assistant about {title}
    </button>
  );
}
