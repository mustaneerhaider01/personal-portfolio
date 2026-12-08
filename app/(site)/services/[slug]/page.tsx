import { ArrowRight, ArrowUpRight, Bot, Check, Layers, LibraryBig, MessageSquare, Plus, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookCallLink } from "@/components/booking/BookCallLink";
import { AskButton } from "@/components/chat/AskButton";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { splitWords } from "@/components/ui/SplitWords";
import { getServiceBySlug, getSiteContent } from "@/lib/content";
import { serviceJsonLd } from "@/lib/seo";
import type { ServiceIcon } from "@/lib/site";
import { excerpt } from "@/lib/utils";

const ICONS: Record<ServiceIcon, typeof Layers> = { apps: Layers, agent: Bot, rag: LibraryBig, llm: Sparkles };

export async function generateStaticParams() {
  const { services } = await getSiteContent();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const result = await getServiceBySlug(slug);
  if (!result) return { title: "Service not found", robots: { index: false } };
  const { service, content } = result;
  const description = excerpt(`${service.summary} ${service.intro}`, 160);
  return {
    title: service.headline,
    description,
    alternates: { canonical: `/services/${service.slug}` },
    keywords: [service.headline, service.shortTitle, ...service.stack.slice(0, 8)],
    openGraph: {
      type: "website",
      url: `/services/${service.slug}`,
      title: `${service.headline} · ${content.profile.name}`,
      description,
      siteName: content.profile.name,
    },
    twitter: { card: "summary_large_image", title: service.headline, description },
  };
}

/** Eyebrow with a short gold rule, as used on every section of the page. */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p data-reveal className="eyebrow mb-5 flex items-center gap-3">
      <span aria-hidden className="h-px w-8 bg-ember" />
      {children}
    </p>
  );
}

function SectionTitle({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <h2
      id={id}
      data-reveal="words"
      className={`text-[clamp(2.1rem,1.3rem_+_2.8cqi,3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance ${className ?? ""}`}
    >
      {splitWords(children)}
    </h2>
  );
}

export default async function ServicePage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const result = await getServiceBySlug(slug);
  if (!result) notFound();
  const { service, content } = result;
  const Icon = ICONS[service.icon];
  const others = content.services.filter((item) => item.slug !== service.slug);
  const scope = service.scope;

  return (
    <article>
      <JsonLd data={serviceJsonLd(content, service)} />

      {/* ---------- Intro ---------- */}
      <header className="relative overflow-hidden border-b border-divider pt-[var(--header-h)]">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,176,32,0.13),transparent_62%)]"
        />
        <div className="container-page relative pt-10 pb-16 @4xl:pt-14 @4xl:pb-24">
          <nav aria-label="Breadcrumb" data-reveal className="mb-10 @4xl:mb-14">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] tracking-[0.16em] text-dim uppercase">
              <li>
                <Link href="/" className="transition-colors hover:text-paper">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/#services" className="transition-colors hover:text-paper">
                  Services
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-mist">
                {service.shortTitle}
              </li>
            </ol>
          </nav>

          <div className="grid gap-12 @5xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] @5xl:items-center @5xl:gap-16">
            <div>
              <Eyebrow>{service.shortTitle}</Eyebrow>
              <h1
                data-reveal="words"
                className="max-w-[18ch] text-[clamp(2.5rem,1.1rem_+_3.6cqi,4.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
              >
                {splitWords(service.headline)}
              </h1>
              <p
                data-reveal
                style={{ "--d": "0.2s" } as React.CSSProperties}
                className="mt-4 max-w-[62ch] text-base leading-relaxed text-mist @2xl:text-[1.0625rem] @5xl:text-lg"
              >
                {service.intro}
              </p>
            </div>

            <Reveal delay={0.15} className="group relative">
              <CornerBrackets radius="2rem" />
              <aside
                aria-label="What's included"
                className="relative overflow-hidden rounded-[1.5rem] border border-line-strong bg-ink-2/80 p-7 backdrop-blur-md @2xl:p-8"
              >
                <div className="flex items-center gap-4">
                  <span className="grid size-11 place-items-center rounded-xl border border-ember/40 bg-ember/5 text-ember">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <p className="eyebrow">What&apos;s included</p>
                </div>
                {/* What's included: the service's short list from Sanity, or its outcomes if that's empty. */}
                <ul className="mt-7 space-y-3.5">
                  {(service.deliverables.length
                    ? service.deliverables
                    : service.outcomes.map((item) => item.title)
                  ).map((item) => (
                    <li key={item} className="flex items-center gap-3 text-paper/90">
                      <Check className="size-4 shrink-0 text-ember" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 grid gap-3">
                  <BookCallLink className="btn-primary w-full py-3.5">
                    Book a free discovery call <ArrowUpRight className="size-4" aria-hidden />
                  </BookCallLink>
                  <AskButton
                    question={`How would you approach ${/^[aeiou]/i.test(service.projectNoun) ? "an" : "a"} ${service.projectNoun} project for my business? What does the process look like?`}
                    className="btn-ghost w-full py-3.5"
                  >
                    <MessageSquare className="size-4" aria-hidden /> Ask my AI about this
                  </AskButton>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </header>

      {/* ---------- Outcomes ---------- */}
      <section aria-labelledby="outcomes-title" className="container-page section-y">
        <Eyebrow>Outcomes</Eyebrow>
        <SectionTitle id="outcomes-title" className="mb-12 max-w-[20ch] @4xl:mb-16">
          What you get from this engagement.
        </SectionTitle>
        <ol className="grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line @2xl:grid-cols-2 @5xl:grid-cols-4">
          {service.outcomes.map((outcome, index) => (
            <Reveal as="li" key={outcome.title} delay={index * 0.06} className="bg-ink p-7 @2xl:p-8">
              <span className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-8 text-xl font-semibold @2xl:text-[1.35rem]">{outcome.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{outcome.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Deliverables + use cases ---------- */}
      <section className="border-y border-divider bg-ink-2/40">
        <div className="container-page grid gap-16 section-y @4xl:grid-cols-2 @4xl:gap-14">
          <div>
            <Eyebrow>Deliverables</Eyebrow>
            <SectionTitle id="scope-title" className="mb-10">
              Scope, made concrete.
            </SectionTitle>
            <ul className="border-t border-line">
              {scope.map((item, index) => (
                <li
                  key={item}
                  data-reveal
                  style={{ "--d": `${index * 0.05}s` } as React.CSSProperties}
                  className="flex gap-4 border-b border-line py-4 text-paper/90 @2xl:text-[1.05rem]"
                >
                  <Check className="mt-1 size-4 shrink-0 text-ember" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div>
              <Eyebrow>Use cases</Eyebrow>
              <SectionTitle id="usecases-title" className="mb-10">
                Where it delivers value.
              </SectionTitle>
              <ul className="grid gap-3">
                {service.useCases.map((item, index) => (
                  <li
                    key={item}
                    data-reveal
                    style={{ "--d": `${index * 0.05}s` } as React.CSSProperties}
                    className="rounded-2xl border border-line bg-ink-2 px-5 py-4 text-paper/90 transition-colors hover:border-line-strong"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12">
              <p data-reveal className="eyebrow mb-4">
                Technology
              </p>
              <ul data-reveal className="flex flex-wrap gap-2">
                {service.stack.map((tech) => (
                  <li key={tech} className="chip text-paper/85">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Process ---------- */}
      <section aria-labelledby="process-title" className="relative border-y border-divider">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div className="container-page relative section-y">
          <Eyebrow>How we work</Eyebrow>
          <SectionTitle id="process-title" className="max-w-[18ch]">
            A delivery process built for zero surprises.
          </SectionTitle>
          <p data-reveal className="mt-5 mb-12 max-w-[60ch] text-lg leading-relaxed text-mist">
            Clear milestones, working demos every week and quality checks at each step, so you always know what&apos;s
            done, what&apos;s next and what it costs.
          </p>
          <ol className="grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line @2xl:grid-cols-2 @5xl:grid-cols-5">
            {content.profile.deliveryProcess.map((step, index) => (
              <Reveal
                as="li"
                key={step.title}
                delay={index * 0.06}
                className="bg-ink p-6 @2xl:p-7 @2xl:last:col-span-2 @5xl:last:col-span-1"
              >
                <span className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section
        aria-labelledby="faq-title"
        className="container-page grid gap-10 section-y @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] @4xl:gap-16"
      >
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <SectionTitle id="faq-title" className="max-w-[14ch]">
            {`${service.shortTitle}: common questions.`}
          </SectionTitle>
        </div>
        <div data-reveal className="border-t border-line">
          {service.faqs.map((faq) => (
            <details key={faq.question} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium transition-colors hover:text-ember @2xl:text-xl [&::-webkit-details-marker]:hidden">
                {faq.question}
                <Plus
                  className="size-5 shrink-0 text-ember transition-transform duration-300 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="max-w-[68ch] pb-6 leading-relaxed text-mist">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Other services ---------- */}
      {others.length > 0 && (
        <nav aria-label="Other services" className="border-t border-divider">
          <div className="container-page py-12">
            <p className="eyebrow mb-5">Other services</p>
            <ul className="flex flex-wrap gap-3">
              {others.map((other) => (
                <li key={other._id}>
                  <Link
                    href={`/services/${other.slug}`}
                    className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm text-paper/90 transition-colors hover:border-ember hover:text-ember"
                  >
                    {other.shortTitle}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {/* ---------- CTA ---------- */}
      <section aria-labelledby="cta-title" className="relative overflow-hidden border-t border-divider">
        <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 left-1/2 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,176,32,0.14),transparent_62%)]"
        />
        <div className="container-page relative flex flex-col items-center py-20 text-center @4xl:py-28">
          <p data-reveal className="eyebrow mb-6 flex items-center gap-2.5">
            <span
              aria-hidden
              className={`size-[7px] rounded-full ${content.profile.availableForWork === false ? "bg-dim" : "animate-soft-pulse bg-moss motion-reduce:animate-none"}`}
            />
            {content.profile.availableForWork === false ? "Booked for now" : "Available for new projects"}
          </p>
          <h2
            id="cta-title"
            data-reveal="words"
            className="max-w-[24ch] text-[clamp(2.5rem,1.1rem_+_3.6cqi,4.25rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
          >
            {splitWords(
              <>
                Let&apos;s scope your{" "}
                <span data-atomic className="font-serif font-normal text-ember italic">
                  {service.projectNoun}
                </span>{" "}
                project.
              </>,
            )}
          </h2>
          <p data-reveal className="mt-4 max-w-[52ch] text-lg leading-relaxed text-mist">
            A free 30-minute call. You&apos;ll leave with a clear view of the approach, the risks and the next steps,
            whether or not we work together.
          </p>
          <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
            <BookCallLink className="btn-primary px-6 py-3.5">
              Book a free discovery call <ArrowUpRight className="size-4" aria-hidden />
            </BookCallLink>
            <Link href="/contact" className="btn-ghost px-6 py-3.5">
              Send project details
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
