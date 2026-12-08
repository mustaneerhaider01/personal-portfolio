import type { Metadata } from "next";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { ContactAside } from "@/components/contact/ContactAside";
import { ContactForm } from "@/components/contact/ContactForm";
import { InlineScheduler } from "@/components/contact/InlineScheduler";
import { accent } from "@/components/ui/Accent";
import { Backdrop } from "@/components/ui/Backdrop";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { Eyebrow } from "@/components/ui/Eyebrow";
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

export default async function ContactPage() {
  const content = await getSiteContent();
  const { services } = content;

  return (
    <article>
      <JsonLd data={contactJsonLd(content)} />

      <header className="relative overflow-hidden border-b border-divider pt-(--header-h)">
        <Backdrop glow="-top-40 h-144 w-224 bg-[radial-gradient(circle,rgba(255,176,32,0.13),transparent_62%)]" />
        <div className="container-page relative pt-10 pb-16 @4xl:pt-14 @4xl:pb-20">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <Eyebrow>Work with me</Eyebrow>
          <h1 data-reveal="words" className="heading-display">
            {splitWords(accent("Got an idea? Let's get it *shipped.*", { atomic: true }))}
          </h1>
          <p
            data-reveal
            style={{ "--d": "0.2s" }}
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
            <div className="rounded-3xl border border-line-strong bg-ink-2/80">
              <ContactForm needs={[...services.map((service) => service.shortTitle), "Something else"]} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <InlineScheduler />
          </Reveal>
        </div>

        <ContactAside content={content} />
      </div>
    </article>
  );
}
