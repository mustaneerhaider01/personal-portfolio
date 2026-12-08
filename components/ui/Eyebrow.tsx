import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Small uppercase label with a short gold rule, revealed on scroll. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p data-reveal className={cn("eyebrow mb-5 flex items-center gap-3", className)}>
      <span aria-hidden className="h-px w-8 bg-ember" />
      {children}
    </p>
  );
}
