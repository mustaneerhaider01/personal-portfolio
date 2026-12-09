# Project status

_Last updated: 2026-12-09, with the project visuals and case-study transition on top of `be72110`._

This is Mustaneer Haider's portfolio site. It presents his work and brings in client work through four services, a chat assistant, a contact form and call booking. It's built with Next.js 16, React 19 and Tailwind 4, the content is in Sanity, and it's hosted on Vercel. How the code fits together is described in [CLAUDE.md](../CLAUDE.md).

## Current state

The revamp is done and merged to `main` (PR #1, 2026-12-08). It replaced the 2023 site completely. All 43 e2e tests pass. Nothing is in progress.

## What's built

| Area | What exists | Where |
| --- | --- | --- |
| Home page | Hero, About, Services, Work, Experience, contact call-to-action. Work cards show an animated scene instead of a screenshot, and no tech stack. | `app/(site)/page.tsx`, `components/sections/` |
| Hero | "Process" canvas: faint UI pieces drift, then act out the front deck card's process (Apps builds a page from components, Agents calls tools in order with an approval pause, RAG retrieves and cites chunks). Hover names a piece; clicking empty space runs the next process there. A service deck with an illustrated scene per service that advances on its own. One still frame when reduced motion is on. | `components/hero/HeroProcess.tsx`, `components/hero/` |
| Service pages | Four: web & mobile apps, AI agents, RAG, LLM integrations. Intro, scope, process, outcomes, FAQ, call to action. | `app/(site)/services/[slug]/`, `components/services/` |
| Project pages | One page per Sanity project. The whole card expands into the whole page, its scene growing into the hero; Back, the Work breadcrumb and "All work" shrink it back into its card (React `<ViewTransition>`, `components/projects/ProjectTransitions.tsx`). Tech stack in the sidebar. No screenshots. | `app/(site)/projects/[slug]/` |
| Project visuals | Seven SVG/CSS scenes (dashboard, agent, map, mobile, layers, lessons, media), picked by the Project's "Visual" field or inferred from title and summary. Pause off-screen; still for reduced motion. | `components/projects/` |
| Contact page | Form sent with EmailJS from the browser (asks for budget, timeline and needs). Inline Calendly scheduler. Local time. | `app/(site)/contact/`, `components/contact/` |
| AI chat | Floating avatar launcher and side panel. Replies stream from Claude Haiku 5.5. Suggested FAQs are answered without calling the model. History is kept in sessionStorage for the tab. | `components/chat/`, `app/api/chat/`, `lib/chat/` |
| Command palette | ⌘K / Ctrl K. Searches pages, services and actions (copy email, download CV, book a call). Can pass a query to the chat. | `components/search/`, `lib/search.ts` |
| Booking | "Book a call" opens a Calendly popup. The script loads on hover or click. | `components/booking/` |
| Site chrome | Header with an availability dot, full-screen mobile menu, footer, custom cursor, Lenis smooth scroll, scroll reveals, spotlight and magnetic effects | `components/site/`, `components/ui/` |
| SEO / GEO | Metadata per page, OG images, JSON-LD, sitemap, robots, manifest, `/llms.txt` | `lib/seo.ts`, `lib/og.tsx`, `app/` |
| CMS | Sanity Studio at `/studio`. Document types: Profile (singleton), Service, Project, Experience, Skill, Social, FAQ. | `sanity/` |
| CV | Download link | `public/cv.pdf` |
| Tests | Playwright e2e at 375, 768, 1280 and 1920 px, with a mocked Anthropic API. There are no unit tests. | `tests/e2e/` |

## Decisions in effect

Change these only on purpose, and record the change here.

- **Content vs. code.** Content that changes is in Sanity. A Sanity edit goes live through Sanity Live without a deploy. Routes, service URLs and UI labels are in code.
- **At most four services.** Each service needs a unique icon, and there are four icons. A fifth needs code changes (see CLAUDE.md).
- **No email backend.** The contact form uses EmailJS public keys from the browser.
- **The chat is kept cheap.** It uses Haiku with strict caps, and FAQs never reach the model. Choosing a larger model or raising the limits is a cost decision.
- **Projects show scenes, not screenshots.** Cards and case-study heroes use an animated scene chosen per project. The Sanity screenshot is only used for link previews and JSON-LD.
- **Dark theme only.**
- **E2E tests only.** Behaviour is covered by Playwright, not unit tests.

## Known limitations

- On mid-size screens (around 1470 px wide) the hero has little free space, so a background process can sit partly behind the headline.
- The chat rate limiter is in memory, per server instance, so on serverless it isn't a global limit. Moving it to Redis (e.g. Upstash) would make it global.
- Closing animations only run when returning to the home page. Browser Back is replayed as an animated navigation by intercepting popstate before Next does; a Next upgrade that changes its popstate handling could break this (covered by e2e).
- Sanity Live only works on origins listed in Sanity's CORS settings. A new domain, or a port other than localhost:3000, has to be added there.

## Next up

_Nothing planned yet._

## Change log

Newest first. One line per major change.

- **2026-12-09**: Case studies open by the card expanding into the page and close back into it (browser Back included); screenshots removed from the page.
- **2026-12-09**: Project visuals: animated scenes replace screenshots on Work cards and open every case study; tech stack moved off the cards; new optional Project "Visual" field.
- **2026-12-09**: Hero background replaced: "ember currents" gave way to a canvas that acts out the front service card's process (build, agent tool calls, retrieval). The old `HeroBackground.tsx` is kept for reverting.
- **2026-12-08**: Revamp (PR #1). Rebuilt on Next.js 16. All content moved to Sanity. New hero. Four service pages, including the new LLM integrations service. AI chat, command palette, Calendly booking, SEO/GEO, Playwright suite.
- **2023–2026-11**: The original portfolio (Next.js + Sanity), with responsiveness fixes along the way.

---

_Update this page when a page, feature, integration, content type or decision changes. Bug fixes and styling tweaks don't need an entry. Edit it in place and keep it short._
