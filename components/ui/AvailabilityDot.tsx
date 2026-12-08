import { cn } from "@/lib/utils";

/** The pulsing "available for work" dot; grey and still when booked. */
export function AvailabilityDot({
  available,
  tone = "moss",
  className = "size-1.75",
}: {
  available: boolean;
  tone?: "moss" | "ember";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "rounded-full",
        className,
        available
          ? cn("animate-soft-pulse motion-reduce:animate-none", tone === "ember" ? "bg-ember" : "bg-moss")
          : "bg-dim",
      )}
    />
  );
}
