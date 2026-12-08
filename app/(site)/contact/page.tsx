import { ArrowUpRight, CalendarDays, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { ContactForm } from "@/components/contact/ContactForm";
import { InlineScheduler } from "@/components/contact/InlineScheduler";
import { LocalTime } from "@/components/contact/LocalTime";
import { SocialIcon } from "@/components/site/SocialIcon";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { splitWords } from "@/components/ui/SplitWords";
import { getSiteContent } from "@/lib/content";
import { contactJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent();
  const description = `Have an idea for a product or AI agent? Send ${profile.name} a few details or book a free 30-minute call. Replies within a day.`;
  return {
    title: "Contact",
    description,
    alternates: { canonical: "/contact" },
    openGraph: {
      type: "website",
      url: "/contact",
      title: `Contact · ${profile.name}`,
      description,
      siteName: profile.name,
    },
    twitter: { card: "summary_large_image", title: `Contact · ${profile.name}`, description },
  };
}

type Route = { key: string; icon: React.ReactNode; title: string; sub: string; href: string };

export default async function ContactPage() {
  const content = await getSiteContent();
  const { profile, socials, services } = content;
  const available = profile.availableForWork !== false;
  const needs = [...services.map((service) => service.shortTitle), "Something else"];

  const candidates: Array<Route | "" | null | undefined> = [
    profile.email && {
      key: "email",
      icon: <Mail className="size-5" aria-hidden />,
      title: "Email",
      sub: profile.email,
      href: `mailto:${profile.email}`,
    },
    ...socials
      .filter((social) => social.url && /linkedin/i.test(social.title))
      .map((social) => ({
        key: social._id,
        icon: <SocialIcon title={social.title} className="size-5" />,
        title: social.title,
        sub: "Connect or message",
        href: social.url!,
      })),
    profile.phoneNumber && {
      key: "phone",
      icon: <Phone className="size-5" aria-hidden />,
      title: "Phone",
      sub: profile.phoneNumber,
      href: `tel:${profile.phoneNumber.replace(/[^+\d]/g, "")}`,
    },
  ];
  const routes = candidates.filter((route): route is Route => Boolean(route));

  const rowClass =
    "group flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-ember/50 hover:bg-white/[0.02]";

  return (
    <article>
      <JsonLd data={contactJsonLd(content)} />

      <header className="relative overflow-hidden border-b border-divider pt-[var(--header-h)]">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,176,32,0.13),transparent_62%)]"
        />
        <div className="container-page relative pt-10 pb-16 @4xl:pt-14 @4xl:pb-20">
          <nav aria-label="Breadcrumb" data-reveal className="mb-10 @4xl:mb-14">
            <ol className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.16em] text-dim uppercase">
              <li>
                <Link href="/" className="transition-colors hover:text-paper">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-mist">
                Contact
              </li>
            </ol>
          </nav>
          <p data-reveal className="eyebrow mb-5 flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-ember" />
            Work with me
          </p>
          <h1
            data-reveal="words"
            className="text-[clamp(2.5rem,1.1rem_+_3.6cqi,4.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
          >
            {splitWords(
              <>
                Got an idea? Let&apos;s get it{" "}
                <span data-atomic className="font-serif font-normal text-ember italic">
                  shipped.
                </span>
              </>,
            )}
          </h1>
          <p
            data-reveal
            style={{ "--d": "0.2s" } as React.CSSProperties}
            className="mt-4 max-w-[58ch] text-base leading-[1.6] text-mist @2xl:text-lg"
          >
            Share a few details about your idea and I&apos;ll reply within a day with honest thoughts on feasibility,
            approach and next steps. Rather talk?{" "}
            <BookCallLink className="text-paper underline decoration-ember/60 underline-offset-4 transition-colors hover:text-ember">
              Book a free 30-minute call
            </BookCallLink>
            .
          </p>
        </div>
      </header>

      <div className="container-page grid gap-8 py-16 @4xl:py-20 @5xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] @5xl:items-start @5xl:gap-10">
        <div className="grid gap-6">
          <Reveal className="group relative">
            <CornerBrackets radius="2rem" />
            <div className="rounded-[1.5rem] border border-line-strong bg-ink-2/80">
              <ContactForm needs={needs} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <InlineScheduler />
          </Reveal>
        </div>

        <aside
          aria-label="Other ways to reach me"
          className="grid gap-6 @5xl:sticky @5xl:top-[calc(var(--header-h)+1.5rem)]"
        >
          <Reveal delay={0.1}>
            <div className="rounded-[1.5rem] border border-line bg-ink-2 p-5 @2xl:p-6">
              <p className="eyebrow mb-4">Fastest routes</p>
              <ul className="grid gap-3">
                <li>
                  <BookCallLink className={rowClass} data-testid="contact-book-call">
                    <span className="text-ember">
                      <CalendarDays className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-paper">Book a discovery call</span>
                      <span className="block truncate text-xs text-mist">Free · 30 minutes · Calendly</span>
                    </span>
                    <ArrowUpRight className="size-4 text-dim transition-colors group-hover:text-ember" aria-hidden />
                  </BookCallLink>
                </li>
                {routes.map((route) => (
                  <li key={route.key}>
                    <a
                      href={route.href}
                      {...(route.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={rowClass}
                    >
                      <span className="text-ember">{route.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-paper">{route.title}</span>
                        <span className="block truncate text-xs text-mist">{route.sub}</span>
                      </span>
                      <ArrowUpRight className="size-4 text-dim transition-colors group-hover:text-ember" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="group relative">
            <CornerBrackets radius="2rem" />
            <div className="rounded-[1.5rem] border border-line bg-ink-2 p-6">
              <p className="flex items-center gap-2.5 text-paper">
                <span
                  aria-hidden
                  className={`size-[7px] rounded-full ${available ? "animate-soft-pulse bg-moss motion-reduce:animate-none" : "bg-dim"}`}
                />
                {available ? "Available for new projects" : "Booked for now"}
              </p>
              <p className="mt-3 font-mono text-[0.68rem] tracking-[0.14em] text-dim uppercase">
                <LocalTime place={profile.location} />
              </p>
              <ul className="mt-5 space-y-2.5 text-[0.95rem] text-mist">
                {[
                  "Reply within a day",
                  "Free 30-minute discovery call",
                  "Written scope and quote before any commitment",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-ember" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </aside>
      </div>
    </article>
  );
}
