# Mustaneer Haider — Portfolio

Personal portfolio built with **Next.js 16** (App Router, Server Components), **React 19**, **Tailwind CSS 4**, **Sanity 6** with **Sanity Live**, a lazy-loaded **React Three Fiber** hero, and an AI chat powered by **Claude Haiku 5.5**.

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

- Schemas live in `sanity/schemaTypes`. All fields from the original schema were kept, so existing content is untouched; new fields are optional.
- All site content comes from one GROQ query (`sanity/lib/queries.ts`), fetched with `sanityFetch` from `defineLive`. `<SanityLive />` in the root layout revalidates pages when content is published.
- **Sanity Live needs your site's origin in the project's CORS settings** (sanity.io/manage → API → CORS origins), including the production domain. `http://localhost:3000` is already allowed.
- New document types:
  - **Service**: the three services shown on the site. Until you add some, built-in defaults are used. Seed them with `npx sanity migration run seed-services --no-dry-run`. Each service also gets a detail page at `/services/[slug]`; its long-form copy (outcomes, deliverables, use cases, stack, FAQs) lives in `lib/services.ts`, matched by the service's icon.
  - **FAQ**: suggestion chips in the chat. Answers are shown as written, without calling the model. Without FAQ documents, answers are generated from your content.
- Project URLs use the project's slug, or a slug derived from the title. To store slugs in Sanity, run `npx sanity migration run add-project-slugs --no-dry-run` (needs `npx sanity login`).

## AI chat

- `POST /api/chat` streams plain text from `claude-haiku-5-5`.
- The system prompt is built from Sanity content and marked for prompt caching. It contains no per-request data, so the cache keeps hitting until content changes.
- Cost controls: `max_tokens` 450, thinking off with low effort, only the last 6 messages sent, user messages capped at 600 characters, same-origin check, and a per-IP limit of 8 requests per minute and 60 per day.
- The rate limiter is in memory, per server instance. For a strict global limit on serverless, back it with Redis (e.g. Upstash).
- Off-topic questions are declined. Interest in working together is pointed to `#contact`.

## SEO & GEO

Per-page metadata with canonical URLs, `sitemap.xml`, `robots.txt`, dynamic Open Graph images, JSON-LD (`Person`, `ProfessionalService` with services, `CreativeWork` per project, `Service` and `FAQPage` per service page, `BreadcrumbList`) and `/llms.txt`.

## Tests

`npm run test:e2e` builds nothing itself. It starts `next start` on port 3000 plus a local mock of the Anthropic API (`tests/e2e/mock-anthropic.mjs`), so the chat route runs for real without an API key or cost. It checks every page at 375, 768, 1280 and 1920 px for rendering, horizontal overflow and console errors, the chat flows, API guards, SEO routes and reduced motion.

Port 3000 is used because it's an allowed Sanity CORS origin. If something else is running there, add another origin (e.g. `http://localhost:3100`) in Sanity's CORS settings and run `E2E_PORT=3100 npm run test:e2e`. Or skip the CORS change and ignore Sanity Live's blocked connection: `E2E_IGNORE_SANITY_CORS=1 E2E_PORT=3100 npm run test:e2e`.
