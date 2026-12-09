import Link from "next/link";
import { Fragment } from "react";

import { cn } from "@/lib/utils";

type Crumb = {
  label: string;
  href?: string;
  /** Closes a case study back into its card on the home page (components/projects/ProjectTransitions.tsx). */
  back?: boolean;
};

const VARIANTS = {
  /** Uppercase, tracked: page headers (services, contact). */
  default: {
    nav: "mb-10 @4xl:mb-14",
    list: "flex-wrap text-[0.7rem] tracking-[0.16em] uppercase",
    link: "transition-colors hover:text-paper",
    current: "text-mist",
  },
  /** Plain mono: project pages, where the long title truncates. */
  compact: { nav: "mb-10", list: "text-xs", link: "hover:text-paper", current: "truncate text-mist" },
};

/** Breadcrumb trail; the last item is the current page. */
export function Breadcrumbs({
  items,
  variant = "default",
  reveal = true,
}: {
  items: Crumb[];
  variant?: keyof typeof VARIANTS;
  /** Reveal on scroll by itself; off when a parent already does. */
  reveal?: boolean;
}) {
  const styles = VARIANTS[variant];
  return (
    <nav aria-label="Breadcrumb" data-reveal={reveal || undefined} className={styles.nav}>
      <ol className={cn("flex items-center gap-2 font-mono text-dim", styles.list)}>
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 && <li aria-hidden>/</li>}
            {item.href ? (
              <li>
                <Link
                  href={item.href}
                  className={styles.link}
                  {...(item.back && {
                    scroll: false,
                    transitionTypes: ["project-close"],
                    "data-project-back": "",
                  })}
                >
                  {item.label}
                </Link>
              </li>
            ) : (
              <li aria-current="page" className={styles.current}>
                {item.label}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
