import { ArrowUpRight, CalendarDays, Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { SocialIcon } from "@/components/site/SocialIcon";
import { AvailabilityDot } from "@/components/ui/AvailabilityDot";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/content";
import { AVAILABILITY } from "@/lib/copy";

import { LocalTime } from "./LocalTime";

type Route = { key: string; icon: ReactNode; title: string; sub: string; href: string };

const PROMISES = [
  "Reply within a day",
  "Free 30-minute discovery call",
  "Written scope and quote before any commitment",
];

const ROW_CLASS =
  "group flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-ember/50 hover:bg-white/2";

function RouteRow({ icon, title, sub }: Omit<Route, "key" | "href">) {
  return (
    <>
      <span className="text-ember">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-paper">{title}</span>
        <span className="block truncate text-xs text-mist">{sub}</span>
      </span>
      <ArrowUpRight className="size-4 text-dim transition-colors group-hover:text-ember" aria-hidden />
    </>
  );
}

/** The contact page's sidebar: booking, email, LinkedIn and phone, then availability. */
export function ContactAside({ content }: { content: SiteContent }) {
  const { profile, socials } = content;
  const available = profile.availableForWork !== false;

  const routes: Route[] = [
    ...(profile.email
      ? [
          {
            key: "email",
            icon: <Mail className="size-5" aria-hidden />,
            title: "Email",
            sub: profile.email,
            href: `mailto:${profile.email}`,
          },
        ]
      : []),
    ...socials
      .filter((social) => /linkedin/i.test(social.title))
      .map((social) => ({
        key: social._id,
        icon: <SocialIcon title={social.title} className="size-5" />,
        title: social.title,
        sub: "Connect or message",
        href: social.url,
      })),
    ...(profile.phoneNumber
      ? [
          {
            key: "phone",
            icon: <Phone className="size-5" aria-hidden />,
            title: "Phone",
            sub: profile.phoneNumber,
            href: `tel:${profile.phoneNumber.replace(/[^+\d]/g, "")}`,
          },
        ]
      : []),
  ];

  return (
    <aside
      aria-label="Other ways to reach me"
      className="grid gap-6 @5xl:sticky @5xl:top-[calc(var(--header-h)+1.5rem)]"
    >
      <Reveal delay={0.1}>
        <div className="rounded-3xl border border-line bg-ink-2 p-5 @2xl:p-6">
          <p className="eyebrow mb-4">Fastest routes</p>
          <ul className="grid gap-3">
            <li>
              <BookCallLink className={ROW_CLASS} data-testid="contact-book-call">
                <RouteRow
                  icon={<CalendarDays className="size-5" aria-hidden />}
                  title="Book a discovery call"
                  sub="Free · 30 minutes · Calendly"
                />
              </BookCallLink>
            </li>
            {routes.map(({ key, href, ...route }) => (
              <li key={key}>
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={ROW_CLASS}
                >
                  <RouteRow {...route} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal delay={0.15} className="group relative">
        <CornerBrackets radius="2rem" />
        <div className="rounded-3xl border border-line bg-ink-2 p-6">
          <p className="flex items-center gap-2.5 text-paper">
            <AvailabilityDot available={available} />
            {available ? AVAILABILITY.available : AVAILABILITY.booked}
          </p>
          <p className="mt-3 font-mono text-[0.68rem] tracking-[0.14em] text-dim uppercase">
            <LocalTime place={profile.location} />
          </p>
          <ul className="mt-5 space-y-2.5 text-[0.95rem] text-mist">
            {PROMISES.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-ember" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </aside>
  );
}
