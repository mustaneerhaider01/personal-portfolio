# Mustaneer Haider — Portfolio

Personal portfolio built with **Next.js 16** (App Router, Server Components), **React 19**, **Tailwind CSS 4**, **Sanity 6** with **Sanity Live**, a canvas "ember currents" hero with an illustrated service deck, and an AI chat powered by **Claude Haiku 5.5**.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

The Studio is at `/studio`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (flat config, Next.js rules) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run typegen` | Extract the Sanity schema and regenerate `sanity.types.ts` from schemas and GROQ queries |
| `npm run test:e2e` | Playwright tests (run `npm run build` first) |

## Environment variables

See [`.env.example`](.env.example). `ANTHROPIC_API_KEY` is read only by the server route `app/api/chat/route.ts` and never reaches the browser.

## Content (Sanity)

Sanity holds the content that changes: profile, hero headline and intro, the "How we work" steps, services, projects, experience, skills, socials and chat FAQs. Fixed wording (section headings, button labels, form labels) lives in the components; labels used in several places are in `lib/copy.ts`.

- Schemas live in `sanity/schemaTypes`. After changing a schema or the query, run `npm run typegen`.
- All site content comes from one GROQ query (`sanity/lib/queries.ts`), fetched with `sanityFetch` from `defineLive` and normalised into app types in `lib/content.ts`. `<SanityLive />` in the root layout revalidates pages when content is published.
- **Sanity Live needs your site's origin in the project's CORS settings** (sanity.io/manage → API → CORS origins), including the production domain. `http://localhost:3000` is already allowed.
- Documents:
  - **Profile** (singleton): name, role, hero headline (wrap words in `*asterisks*` for the amber accent) and intro, background, contact details, the "How we work" steps. The street address field is private: it is never queried, shown or sent to the AI assistant; only the public location is.
  - **Service**: home card and the full service page. The icon sets the page URL and the hero deck card (cards and illustrations are in `components/hero/HeroScenes.tsx`), so each service needs its own.
  - **Project**, **Experience**, **Skill**, **Social**.
  - **FAQ**: suggestion chips in the chat. Answers are shown as written, without calling the model.
- One-time content changes are written as Sanity migrations in `migrations/<name>/` (`npx sanity migration run <name>`), and removed once applied.

## AI chat

- `POST /api/chat` streams plain text from `claude-haiku-5-5`.
- The system prompt is built from Sanity content and marked for prompt caching. It contains no per-request data, so the cache keeps hitting until content changes.
- Cost and abuse controls: `max_tokens` 450, thinking off with low effort, request bodies capped at 200 KB, only the last 6 messages sent, user messages capped at 600 characters and assistant turns at 2,000, same-origin check, and a per-IP limit of 8 requests per minute and 60 per day.
- Links in replies are rendered by a tiny Markdown renderer that only allows same-site paths, `http(s)`, `mailto` and `tel` URLs (protocol-relative `//host` links are dropped).
- The rate limiter is in memory, per server instance. For a strict global limit on serverless, back it with Redis (e.g. Upstash).
- Off-topic questions are declined. Interest in working together is pointed to `#contact`.

## SEO & GEO

Per-page metadata with canonical URLs, `sitemap.xml`, `robots.txt`, dynamic Open Graph images, JSON-LD (`Person`, `ProfessionalService` with services, `CreativeWork` per project, `Service` and `FAQPage` per service page, `BreadcrumbList`) and `/llms.txt`.

## Tests

`npm run test:e2e` builds nothing itself. It starts `next start` on port 3000 plus a local mock of the Anthropic API (`tests/e2e/mock-anthropic.mjs`), so the chat route runs for real without an API key or cost. It checks every page at 375, 768, 1280 and 1920 px for rendering, horizontal overflow and console errors, the chat flows, API guards, SEO routes and reduced motion.

Port 3000 is used because it's an allowed Sanity CORS origin. If something else is running there, add another origin (e.g. `http://localhost:3100`) in Sanity's CORS settings and run `E2E_PORT=3100 npm run test:e2e`. Or skip the CORS change and ignore Sanity Live's blocked connection: `E2E_IGNORE_SANITY_CORS=1 E2E_PORT=3100 npm run test:e2e`.
