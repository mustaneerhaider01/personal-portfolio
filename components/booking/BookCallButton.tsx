import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

import { BookCallLink } from "./BookCallLink";

/** The primary "Book a free discovery call" button. */
export function BookCallButton({ label, className }: { label: string; className?: string }) {
  return (
    <BookCallLink className={cn("btn-primary", className ?? "px-6 py-3.5")}>
      {label} <ArrowUpRight className="size-4" aria-hidden />
    </BookCallLink>
  );
}
