import type { Metadata } from "next";

import { ChatLauncher } from "@/components/chat/ChatLauncher";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { ProjectTransitions } from "@/components/projects/ProjectTransitions";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { MagneticTracker } from "@/components/ui/MagneticTracker";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { SanityImage } from "@/components/ui/SanityImage";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { SpotlightTracker } from "@/components/ui/SpotlightTracker";
import { getSiteContent } from "@/lib/content";
import { buildSearchIndex } from "@/lib/search";
import { siteDescription } from "@/lib/seo";

/** How many FAQs the chat suggests. */
const CHAT_FAQ_LIMIT = 5;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    applicationName: content.profile.name,
    title: { default: `${content.profile.name}, ${content.profile.role}`, template: `%s · ${content.profile.name}` },
    description: siteDescription(content),
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getSiteContent();
  const { profile } = content;
  // The profile picture (or a dedicated "Chat avatar" if set), shown whole — not zoomed in.
  const avatar = profile.avatar?.asset
    ? profile.avatar
    : profile.profilePic?.asset
      ? profile.profilePic
      : profile.heroImage;
  const avatarImage = avatar?.asset ? (
    <SanityImage src={avatar} alt="" width={128} height={128} sizes="64px" className="size-full object-cover" />
  ) : null;

  return (
    <ChatProvider faqs={content.faqs.slice(0, CHAT_FAQ_LIMIT)}>
      <a
        href="#main"
        className="sr-only z-60 rounded-full bg-paper px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="site-main @container min-h-dvh">
        <Header name={profile.name} socials={content.socials} available={profile.availableForWork !== false} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer content={content} />
      </div>
      <ProjectTransitions />
      <ChatLauncher label={`Ask my AI about ${profile.firstName}`}>
        {avatarImage}
      </ChatLauncher>
      <ChatPanel firstName={profile.firstName} avatar={avatarImage} />
      <CommandPalette items={buildSearchIndex(content)} />
      <CustomCursor />
      <SpotlightTracker />
      <MagneticTracker />
      <RevealObserver />
      <SmoothScroll />
    </ChatProvider>
  );
}
