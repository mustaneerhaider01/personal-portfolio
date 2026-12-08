import { expect, test } from "./fixtures";

const MOCK = "http://localhost:4010";

test.describe("chat API", () => {
  test("rejects cross-origin and malformed requests", async ({ request, baseURL }) => {
    const foreign = await request.post("/api/chat", {
      headers: { Origin: "https://evil.example", "x-forwarded-for": "198.51.100.1" },
      data: { messages: [{ role: "user", content: "hi" }] },
    });
    expect(foreign.status()).toBe(403);

    const malformed = await request.post("/api/chat", {
      headers: { Origin: baseURL!, "x-forwarded-for": "198.51.100.2" },
      data: { messages: "nope" },
    });
    expect(malformed.status()).toBe(400);
  });

  test("sends a cached, capped, trimmed request to Claude Haiku 5.5", async ({ request, baseURL }) => {
    // Twelve turns of history: only the most recent six may reach the model.
    const history = Array.from({ length: 12 }, (_, i) => ({
      role: i % 2 === 0 ? "user" : "assistant",
      content: `turn ${i}`,
    }));
    const marker = `marker-${Date.now()}`;
    history.push({ role: "user", content: `${marker} What has he built recently? `.repeat(50) });

    const response = await request.post("/api/chat", {
      headers: { Origin: baseURL!, "x-forwarded-for": "198.51.100.3" },
      data: { messages: history },
    });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect(await response.text()).toContain("TechEmulsion CRM");

    type Recorded = {
      authenticated: boolean;
      body: {
        model: string;
        stream: boolean;
        max_tokens: number;
        system: Array<{ text: string; cache_control?: unknown }>;
        messages: Array<{ role: string; content: string }>;
      };
    };
    const recorded = (await (await request.get(`${MOCK}/__requests`)).json()) as Recorded[];
    const mine = recorded.find((entry) => entry.body.messages.at(-1)?.content.includes(marker));
    expect(mine).toBeTruthy();
    const body = mine!.body;
    expect(mine!.authenticated).toBe(true);
    expect(body.model).toBe("claude-haiku-5-5");
    expect(body.stream).toBe(true);
    expect(body.max_tokens).toBeLessThanOrEqual(500);
    expect(body.system).toHaveLength(1);
    expect(body.system[0]?.cache_control).toEqual({ type: "ephemeral" });
    // Comfortably above the minimum cacheable prompt length (~3.5 chars per token).
    expect((body.system[0]?.text.length ?? 0) / 3.5).toBeGreaterThan(1024);
    // No volatile data in the cached prefix.
    expect(body.system[0]?.text).not.toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);
    expect(body.messages.length).toBeLessThanOrEqual(6);
    expect(body.messages[0]?.role).toBe("user");
    expect(body.messages.at(-1)?.content.length).toBeLessThanOrEqual(600);
    // Grounding and scope rules are in place.
    expect(body.system[0]?.text).toContain("<site_content>");
    expect(body.system[0]?.text).toMatch(/decline anything unrelated/i);
    expect(body.system[0]?.text).toContain("/contact");
    expect(body.system[0]?.text).toContain("calendly.com/mustaneerhaiderdev/30min");
  });

  test("rate-limits a single IP", async ({ request, baseURL }) => {
    const headers = { Origin: baseURL!, "x-forwarded-for": "203.0.113.77" };
    const statuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const response = await request.post("/api/chat", {
        headers,
        data: { messages: [{ role: "user", content: `question ${i}` }] },
      });
      statuses.push(response.status());
      await response.body();
    }
    expect(statuses.filter((status) => status === 200).length).toBe(8);
    expect(statuses.at(-1)).toBe(429);
  });
});

test.describe("SEO & GEO", () => {
  test("home metadata and structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Mustaneer Haider/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/$|:\d+$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const graph = (JSON.parse(raw!) as { "@graph": Array<{ "@type": string; hasOfferCatalog?: { itemListElement: unknown[] } }> })["@graph"];
    const types = graph.map((node) => node["@type"]);
    expect(types).toContain("Person");
    expect(types).toContain("WebSite");
    const service = graph.find((node) => node["@type"] === "ProfessionalService");
    expect(service?.hasOfferCatalog?.itemListElement).toHaveLength(4);
    const works = graph.filter((node) => node["@type"] === "CreativeWork");
    expect(works.length).toBe(await page.locator("#work article").count());

    // Semantic landmarks.
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    // The chat panel is an <aside>; while closed it's hidden, so it only joins the landmarks once opened.
    await expect(page.locator("aside#chat-panel")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("robots, sitemap, llms.txt and OG images", async ({ request }) => {
    const homeHtml = await (await request.get("/")).text();
    const homeOg = homeHtml.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(homeOg).toBeTruthy();
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /studio");
    expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(urls.length).toBeGreaterThan(1);
    expect(urls.some((url) => url?.includes("/projects/"))).toBe(true);

    const cv = await request.get("/cv.pdf");
    expect(cv.ok()).toBe(true);
    expect(cv.headers()["content-type"]).toContain("application/pdf");

    const llms = await request.get("/llms.txt");
    expect(llms.headers()["content-type"]).toContain("text/plain");
    const llmsText = await llms.text();
    expect(llmsText).toMatch(/^# /);
    expect(llmsText).toContain("## Services");
    expect(llmsText).toContain("/services/rag-development");
    expect(urls.some((url) => url?.endsWith("/services/ai-agent-development"))).toBe(true);
    expect(llmsText).toContain("## Projects");

    const og = await request.get(new URL(homeOg!).pathname);
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toBe("image/png");

    const projectPath = new URL(urls.find((url) => url?.includes("/projects/"))!).pathname;
    const projectHtml = await (await request.get(projectPath)).text();
    const ogImage = projectHtml.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(ogImage).toBeTruthy();
    const projectOg = await request.get(new URL(ogImage!).pathname);
    expect(projectOg.status()).toBe(200);
    expect(projectOg.headers()["content-type"]).toBe("image/png");
  });

  test("unknown routes return a 404 page", async ({ page }) => {
    const response = await page.goto("/projects/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Nothing here");
  });
});
