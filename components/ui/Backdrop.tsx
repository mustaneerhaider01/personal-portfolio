import { cn } from "@/lib/utils";

/**
 * Decorative background for page headers and calls to action: the faint gold grid,
 * plus an optional amber glow centred at the top. Place inside a `relative` box.
 */
export function Backdrop({ glow }: { glow?: string }) {
  return (
    <>
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      {glow && (
        <div aria-hidden className={cn("pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full", glow)} />
      )}
    </>
  );
}
