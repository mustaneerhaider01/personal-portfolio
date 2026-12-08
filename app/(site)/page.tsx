import type { Metadata } from "next";

import { About } from "@/components/sections/About";
import { ContactCta } from "@/components/sections/ContactCta";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { JsonLd } from "@/components/ui/JsonLd";
import { getSiteContent } from "@/lib/content";
import { homeJsonLd, siteDescription } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  const { profile } = content;
  const title = `${profile.name}, ${profile.role}`;
  const description = siteDescription(content);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    authors: [{ name: profile.name, url: "/" }],
    creator: profile.name,
    keywords: [
      profile.name,
      profile.role,
      "full-stack developer",
      "AI agent development",
      "RAG application development",
      "Next.js developer",
      "React Native developer",
      ...content.skills.slice(0, 10).map((skill) => skill.title),
    ],
    openGraph: {
      type: "profile",
      url: "/",
      title,
      description,
      siteName: profile.name,
      locale: "en_US",
      firstName: profile.name.split(" ")[0],
      lastName: profile.name.split(" ").slice(1).join(" ") || undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function HomePage() {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd data={homeJsonLd(content)} />
      <Hero content={content} />
      <About content={content} />
      <Services services={content.services} />
      <Work projects={content.projects} />
      <Experience content={content} />
      <ContactCta content={content} />
    </>
  );
}
