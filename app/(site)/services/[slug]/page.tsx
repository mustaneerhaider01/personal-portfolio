import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OtherServices, ServiceCta } from "@/components/services/ServiceCta";
import { ServiceFaq } from "@/components/services/ServiceFaq";
import { ServiceIntro } from "@/components/services/ServiceIntro";
import { ServiceOutcomes } from "@/components/services/ServiceOutcomes";
import { ServiceProcess } from "@/components/services/ServiceProcess";
import { ServiceScope } from "@/components/services/ServiceScope";
import { JsonLd } from "@/components/ui/JsonLd";
import { getServiceBySlug, getSiteContent } from "@/lib/content";
import { serviceJsonLd } from "@/lib/seo";
import { excerpt } from "@/lib/utils";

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

export default async function ServicePage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const result = await getServiceBySlug(slug);
  if (!result) notFound();
  const { service, content } = result;
  const { profile } = content;

  return (
    <article>
      <JsonLd data={serviceJsonLd(content, service)} />
      <ServiceIntro service={service} />
      <ServiceOutcomes service={service} />
      <ServiceScope service={service} />
      <ServiceProcess steps={profile.deliveryProcess} />
      <ServiceFaq service={service} />
      <OtherServices services={content.services.filter((item) => item.slug !== service.slug)} title="Other services" />
      <ServiceCta service={service} available={profile.availableForWork !== false} />
    </article>
  );
}
