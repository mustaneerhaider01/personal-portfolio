import { cn } from "@/lib/utils";

/**
 * Gold corner brackets sitting just outside a rounded frame (top-left and
 * bottom-right), curved to follow its radius. Place inside a `relative group`.
 * On hover of the group they ease slightly outward.
 */
export function CornerBrackets({ className, radius = "2.25rem" }: { className?: string; radius?: string }) {
  const style = { "--bracket-r": radius } as React.CSSProperties;
  return (
    <>
      <span
        aria-hidden
        style={style}
        className={cn(
          "pointer-events-none absolute -top-2 -left-2 z-10 size-11 rounded-tl-[var(--bracket-r)] border-t border-l border-ember/80 transition-[translate] duration-700 ease-out-expo group-hover:-translate-x-1 group-hover:-translate-y-1",
          className,
        )}
      />
      <span
        aria-hidden
        style={style}
        className={cn(
          "pointer-events-none absolute -right-2 -bottom-2 z-10 size-11 rounded-br-[var(--bracket-r)] border-r border-b border-ember/80 transition-[translate] duration-700 ease-out-expo group-hover:translate-x-1 group-hover:translate-y-1",
          className,
        )}
      />
    </>
  );
}
