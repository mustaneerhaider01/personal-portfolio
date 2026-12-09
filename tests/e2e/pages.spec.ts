import type { Page } from "@playwright/test";

import {
  expect,
  horizontalOverflow,
  isolateChatIp,
  scrollThrough,
  test,
} from "./fixtures";

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
] as const;

async function expectLauncherInCorner(
  page: Page,
  viewport: { width: number; height: number },
) {
  const box = await page.getByTestId("chat-launcher").boundingBox();
  expect(box).not.toBeNull();
  const [size, inset] = viewport.width < 768 ? [48, 16] : [56, 24];
  expect(Math.round(box!.width)).toBe(size);
  expect(Math.round(box!.height)).toBe(size);
  expect(Math.round(viewport.width - (box!.x + box!.width))).toBe(inset);
  expect(Math.round(viewport.height - (box!.y + box!.height))).toBe(inset);
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });

    test("home page renders every section", async ({ page, consoleErrors }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "AI systems engineered for production",
      );
      const hero = page.locator("section[aria-labelledby='hero-title']");
      await expect(hero).toContainText("Mustaneer Haider");
      // The service deck sits beside the hero text from 1024px; narrower screens don't show it.
      const deck = page.getByRole("group", { name: "What I build" });
      if (viewport.width >= 1024) {
        await expect(deck).toBeVisible();
        await expect(page.getByRole("tab")).toHaveCount(3);
      } else {
        await expect(deck).toBeHidden();
      }
      // The fragment-field backdrop is a single 2D canvas, and it's running.
      await expect(page.getByTestId("hero-background")).toHaveAttribute("data-state", "idle");
      await expect(hero.locator("canvas")).toHaveCount(1);
      for (const id of ["about", "services", "work", "experience", "contact"]) {
        await expect(page.locator(`section#${id}`)).toBeAttached();
      }
      await scrollThrough(page);
      await expect(page.locator("#services article")).toHaveCount(4);
      await expect(page.locator("#work article").first()).toBeVisible();
      await expect(page.locator("#experience ol > li").first()).toBeVisible();
      await expect(page.locator("#contact").getByRole("link", { name: /Book a free discovery call/ })).toBeVisible();
      await expect(page.locator("#contact").getByRole("link", { name: "Send project details" })).toHaveAttribute(
        "href",
        "/contact",
      );
      await expect(page.locator("footer")).toBeVisible();

      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      await expectLauncherInCorner(page, viewport);
      await page.waitForTimeout(500);
      expect(consoleErrors).toEqual([]);
    });

    test("project page renders", async ({ page, consoleErrors }) => {
      await page.goto("/");
      const firstProject = page
        .locator("#work article a[href^='/projects/']")
        .first();
      const href = await firstProject.getAttribute("href");
      expect(href).toBeTruthy();
      await page.goto(href!);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Breadcrumb" }),
      ).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`${href}$`),
      );
      const jsonLd = await page
        .locator('script[type="application/ld+json"]')
        .first()
        .textContent();
      expect(jsonLd).toContain('"@type":"CreativeWork"');
      await scrollThrough(page);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      await expectLauncherInCorner(page, viewport);
      expect(consoleErrors).toEqual([]);
    });

    test("service pages render", async ({ page, consoleErrors }) => {
      await page.goto("/");
      const links = page.locator("#services article a[href^='/services/']");
      await expect(links).toHaveCount(4);
      const hrefs = await links.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("href")!),
      );
      for (const href of hrefs) {
        await page.goto(href);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(
          page.getByRole("navigation", { name: "Breadcrumb" }),
        ).toBeVisible();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          new RegExp(`${href}$`),
        );
        const jsonLd =
          (await page
            .locator('script[type="application/ld+json"]')
            .first()
            .textContent()) ?? "";
        expect(jsonLd).toContain('"@type":"Service"');
        expect(jsonLd).toContain('"@type":"FAQPage"');
        await scrollThrough(page);
        const faq = page.locator("details.faq").first();
        await faq.locator("summary").click();
        await expect(faq).toHaveAttribute("open", "");
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      }
      expect(consoleErrors).toEqual([]);
    });

    test("contact page renders and validates", async ({ page, consoleErrors }) => {
      await page.goto("/contact");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Got an idea?");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/contact$/);
      const jsonLd = (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "";
      expect(jsonLd).toContain('"@type":"ContactPage"');
      await expect(page.getByTestId("contact-book-call")).toHaveAttribute("href", /calendly\.com/);
      await scrollThrough(page);

      const form = page.getByTestId("contact-form");
      const chip = form.locator("label.contact-chip", { hasText: "AI Agents" });
      await chip.click();
      await expect(chip.locator("input")).toBeChecked();
      await form.getByRole("button", { name: "Send project details" }).click();
      await expect(form.getByRole("alert")).toContainText("check the highlighted fields");
      await expect(form.locator('[aria-invalid="true"]')).toHaveCount(3);
      // Nothing the visitor entered is lost when validation fails.
      await expect(chip.locator("input")).toBeChecked();

      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(consoleErrors).toEqual([]);
    });

    test("chat opens, answers FAQs locally and streams model replies", async ({
      page,
      consoleErrors,
    }) => {
      await isolateChatIp(page);
      const chatCalls: string[] = [];
      page.on(
        "request",
        (request) =>
          request.url().includes("/api/chat") && chatCalls.push(request.url()),
      );

      await page.goto("/");
      const panel = page.getByTestId("chat-panel");
      await expect(panel).toHaveAttribute("data-state", "closed");

      await page.getByTestId("chat-launcher").click();
      await expect(panel).toHaveAttribute("data-state", "open");
      await expect(page.getByTestId("chat-input")).toBeVisible();
      await page.waitForTimeout(600); // let the open transition settle

      const box = await panel.boundingBox();
      expect(box).not.toBeNull();
      if (viewport.width < 768) {
        // Full screen on phones.
        expect(Math.round(box!.width)).toBe(viewport.width);
        expect(Math.round(box!.height)).toBe(viewport.height);
      } else {
        // A right-hand column; the page makes room instead of being covered.
        expect(box!.width).toBeLessThan(viewport.width / 2 + 1);
        expect(Math.round(box!.x + box!.width)).toBe(viewport.width);
        const padding = await page
          .locator(".site-main")
          .evaluate((node) => parseFloat(getComputedStyle(node).paddingRight));
        expect(Math.round(padding)).toBe(Math.round(box!.width));
        const header = await page.locator("header.site-header").boundingBox();
        expect(Math.round(header!.x + header!.width)).toBeLessThanOrEqual(
          Math.round(box!.x) + 1,
        );
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      }

      // Suggested question: answered from Sanity content, no API call.
      await page.getByTestId("chat-faqs").getByRole("button").first().click();
      const messages = page.getByTestId("chat-messages");
      await expect(messages.locator('[data-role="assistant"]')).toHaveCount(1);
      await expect(messages).toContainText("Instant answer");
      expect(chatCalls).toHaveLength(0);

      // Free-form question: streamed from the model via /api/chat.
      await page.getByTestId("chat-input").fill("What has he built recently?");
      await page.getByTestId("chat-send").click();
      await expect(
        messages.locator('[data-role="assistant"]').last(),
      ).toContainText("TechEmulsion CRM", { timeout: 15_000 });
      expect(chatCalls).toHaveLength(1);

      await page.getByTestId("chat-close").click();
      await expect(panel).toHaveAttribute("data-state", "closed");
      expect(consoleErrors).toEqual([]);
    });
  });
}

test.describe("chat behaviour", () => {
  test("interest in working together points to the contact page", async ({
    page,
    consoleErrors,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await isolateChatIp(page);
    await page.goto("/");
    await page.getByTestId("chat-launcher").click();
    await page
      .getByTestId("chat-input")
      .fill("I'd like to hire you for a project");
    await page.keyboard.press("Enter");
    const link = page
      .getByTestId("chat-messages")
      .getByRole("link", { name: "contact page" });
    await expect(link).toBeVisible({ timeout: 15_000 });
    await link.click();
    // On phones the chat closes and the contact page opens (client-side, no reload).
    await expect(page.getByTestId("chat-panel")).toHaveAttribute(
      "data-state",
      "closed",
    );
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByTestId("contact-form")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("floating avatar opens the chat with the input focused", async ({
    page,
  }) => {
    await isolateChatIp(page);
    await page.goto("/");
    const launcher = page.getByTestId("chat-launcher");
    await launcher.click();
    await expect(page.getByTestId("chat-panel")).toHaveAttribute(
      "data-state",
      "open",
    );
    await expect(page.getByTestId("chat-input")).toBeFocused();
    await expect(launcher).toHaveAttribute("data-state", "hidden");
    await page.keyboard.type("Tell me about recent work");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("chat-messages")).toContainText(
      "Tell me about recent work",
    );
    await expect(page.getByTestId("chat-messages")).toContainText(
      "TechEmulsion CRM",
      { timeout: 15_000 },
    );
    await page.getByTestId("chat-close").click();
    await expect(launcher).toHaveAttribute("data-state", "visible");
  });

  test("conversation survives a reload in the same tab", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("chat-launcher").click();
    await page.getByTestId("chat-faqs").getByRole("button").first().click();
    await expect(page.getByTestId("chat-messages")).toContainText(
      "Instant answer",
    );
    await page.reload();
    await page.getByTestId("chat-launcher").click();
    await expect(page.getByTestId("chat-messages")).toContainText(
      "Instant answer",
    );
  });

  test("Escape closes the chat", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("chat-launcher").click();
    await expect(page.getByTestId("chat-panel")).toHaveAttribute(
      "data-state",
      "open",
    );
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("chat-panel")).toHaveAttribute(
      "data-state",
      "closed",
    );
  });

  test("closed chat never flashes when the window crosses a breakpoint", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto("/");
    const panel = page.getByTestId("chat-panel");
    await expect(panel).toHaveAttribute("data-state", "closed");

    // The closed state differs per breakpoint (faded vs slid out); the switch must stay invisible.
    for (const width of [700, 900, 700]) {
      await page.setViewportSize({ width, height: 800 });
      for (let i = 0; i < 8; i++) {
        expect(await panel.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
        await page.waitForTimeout(60);
      }
    }
  });
});

test.describe("accessibility preferences", () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

  test("reduced motion keeps the hero still", async ({
    page,
    consoleErrors,
  }) => {
    await page.goto("/");
    const hero = page.locator("section[aria-labelledby='hero-title']");
    const background = page.getByTestId("hero-background");
    const deck = page.getByTestId("hero-services");
    await expect(background).toHaveAttribute("data-state", "static");

    // The backdrop attaches no pointer tracking: moving the mouse writes nothing.
    await page.mouse.move(300, 400);
    await page.mouse.move(700, 500, { steps: 5 });
    await page.waitForTimeout(400);
    await expect(background).toHaveAttribute("data-state", "static");
    expect(await hero.evaluate((el) => el.style.getPropertyValue("--hero-gx"))).toBe("");

    // The deck doesn't advance on its own (no progress timer) but the tabs still work.
    await page.mouse.move(2, 2);
    await expect(deck).toHaveAttribute("data-playing", "false");
    await expect(deck.locator(".hero-deck__progress")).toHaveCount(0);
    await page.waitForTimeout(1500);
    await expect(deck).toHaveAttribute("data-active", "apps");
    await deck.getByRole("tab", { name: /RAG/ }).click();
    await expect(deck).toHaveAttribute("data-active", "rag");
    expect(consoleErrors).toEqual([]);
  });

  test("reduced motion keeps project visuals still", async ({ page, consoleErrors }) => {
    const running = (selector: string) =>
      page.locator(selector).evaluate((root) =>
        root.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
      );

    await page.goto("/");
    const card = page.locator("#work article").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator(".pv")).toHaveAttribute("data-inview", "");
    expect(await running("#work")).toBe(0);

    await card.locator("a[href^='/projects/']").click();
    await page.waitForURL(/\/projects\//);
    await expect(page.locator("article .pv")).toBeVisible();
    expect(await running("article .pv")).toBe(0);
    expect(consoleErrors).toEqual([]);
  });
});

test("work cards show animated visuals, not screenshots or tech stacks", async ({ page, consoleErrors }) => {
  await page.goto("/");
  const cards = page.locator("#work article");
  await cards.first().scrollIntoViewIfNeeded();
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  await expect(cards.locator("svg[data-kind]")).toHaveCount(count);
  await expect(cards.locator("img")).toHaveCount(0);
  await expect(cards.getByRole("list", { name: "Technologies" })).toHaveCount(0);

  // Visuals play while on screen and pause once scrolled away.
  const visual = cards.first().locator(".pv");
  await expect(visual).toHaveAttribute("data-playing", "true");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(visual).toHaveAttribute("data-playing", "false");

  // Opening a case study runs a view transition: the card's scene grows into the page's hero.
  await cards.first().scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    (window as unknown as { vtTypes: string[] }).vtTypes = [];
    document.startViewTransition = ((arg: StartViewTransitionOptions) => {
      (window as unknown as { vtTypes: string[] }).vtTypes.push(...(arg?.types ?? []));
      return start(arg);
    }) as typeof document.startViewTransition;
  });
  await cards.first().locator("a[href^='/projects/']").click();
  await page.waitForURL(/\/projects\//);
  expect(await page.evaluate(() => (window as unknown as { vtTypes: string[] }).vtTypes)).toContain("project-open");
  await expect(page.locator("article .pv svg[data-kind]")).toBeVisible();
  // No screenshots on the case study; the stack lives here instead of on the card.
  await expect(page.locator("article img")).toHaveCount(0);
  await expect(page.getByText("Built with")).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("full-screen menu opens, traps attention and navigates", async ({
    page,
    consoleErrors,
  }) => {
    await page.goto("/");
    const menu = page.locator("#mobile-menu");
    await expect(menu).toHaveAttribute("data-state", "closed");
    await page.getByTestId("menu-toggle").click();
    await expect(menu).toHaveAttribute("data-state", "open");
    const box = await menu.boundingBox();
    expect(Math.round(box!.width)).toBe(375);
    expect(Math.round(box!.height)).toBe(812);
    await expect(menu.getByRole("link", { name: /About/ })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("data-state", "closed");

    await page.getByTestId("menu-toggle").click();
    await menu.getByRole("link", { name: /Contact/ }).click();
    await expect(menu).toHaveAttribute("data-state", "closed");
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("shipped");
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("command palette", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("opens with Ctrl/⌘K, filters, navigates and hands queries to the AI", async ({
    page,
    consoleErrors,
  }) => {
    await isolateChatIp(page);
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: "Quick search" });

    // The shortcut works once the page has hydrated; retry until then.
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+k");
      await expect(dialog).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(page.getByRole("combobox", { name: "Search" })).toBeFocused();
    // The page behind stays scrollable while the palette is open.
    await page.mouse.move(80, 700);
    await page.mouse.wheel(0, 600);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Download CV.
    await page.keyboard.press("ControlOrMeta+k");
    await page.keyboard.type("cv");
    await expect(dialog.getByRole("option").nth(1)).toContainText(
      "Download CV",
    );
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.keyboard.press("ArrowDown").then(() => page.keyboard.press("Enter")),
    ]);
    expect(download.suggestedFilename()).toBe("Mustaneer-Haider-CV.pdf");
    await expect(dialog).toBeHidden();

    await page.getByTestId("search-trigger").click();
    await expect(dialog).toBeVisible();
    await page.keyboard.type("rag");
    const options = dialog.getByRole("option");
    await expect(options.first()).toContainText("Ask the AI");
    await expect(dialog.getByRole("group", { name: "Services" })).toContainText(
      "RAG Applications",
    );
    // Word-start matching: "rag" must not match words like "leverages".
    await expect(dialog.getByRole("group", { name: "Projects" })).toHaveCount(
      0,
    );
    await page.keyboard.press("ArrowDown");
    await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/services\/rag-development$/);
    await expect(dialog).toBeHidden();

    await page.keyboard.press("ControlOrMeta+k");
    await page.keyboard.type("What has he built recently?");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("chat-panel")).toHaveAttribute(
      "data-state",
      "open",
    );
    await expect(
      page
        .getByTestId("chat-messages")
        .locator('[data-role="assistant"]')
        .last(),
    ).toContainText("TechEmulsion CRM", { timeout: 15_000 });
    expect(consoleErrors).toEqual([]);
  });
});

test("book-a-call buttons open the Calendly popup", async ({ page, consoleErrors }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // Stub Calendly's widget so the test doesn't depend on the network.
  await page.route("https://assets.calendly.com/**", (route) =>
    route.request().url().endsWith(".js")
      ? route.fulfill({
          contentType: "text/javascript",
          body: "window.Calendly = { initPopupWidget: (o) => { window.__calendly = o.url; } };",
        })
      : route.fulfill({ contentType: "text/css", body: "" }),
  );
  await page.goto("/");
  const book = page.locator("header").getByRole("link", { name: "Book a call" });
  await expect(book).toHaveAttribute("href", "https://calendly.com/mustaneerhaiderdev/30min");
  await book.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __calendly?: string }).__calendly)).toContain(
    "calendly.com/mustaneerhaiderdev/30min",
  );
  expect(page.url()).not.toContain("calendly");
  await expect(page.getByRole("link", { name: /Book a free discovery call/ }).first()).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test("hero backdrop follows the mouse", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator("section[aria-labelledby='hero-title']");
  const background = page.getByTestId("hero-background");
  await expect(background).toHaveAttribute("data-state", "idle");
  // Decoration never blocks clicks.
  expect(await background.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");

  await page.mouse.move(200, 600);
  await page.mouse.move(260, 640, { steps: 4 });
  await expect(background).toHaveAttribute("data-state", "active");
  // The spotlight eases toward the pointer, left of and below its resting point.
  await expect
    .poll(() => hero.evaluate((el) => parseFloat(el.style.getPropertyValue("--hero-gx"))))
    .toBeLessThan(-300);
  expect(await hero.evaluate((el) => parseFloat(el.style.getPropertyValue("--hero-ga")))).toBeGreaterThan(0.45);

  // Leaving the hero (onto the fixed header, which sits outside it) sends it back to rest.
  await page.mouse.move(700, 20, { steps: 4 });
  await expect(background).toHaveAttribute("data-state", "idle");
  await expect
    .poll(() => hero.evaluate((el) => Math.abs(parseFloat(el.style.getPropertyValue("--hero-gx")))))
    .toBeLessThan(1);
});

test("hero service deck switches, links and advances on its own", async ({ page, consoleErrors }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const deck = page.getByRole("group", { name: "What I build" });
  await expect(deck).toHaveAttribute("data-active", "apps");
  await expect(deck.getByRole("tab", { name: /Apps/ })).toHaveAttribute("aria-selected", "true");
  // Only the front card is exposed; the two behind are hidden and inert.
  await expect(deck.getByRole("tabpanel")).toHaveCount(1);
  await expect(deck.getByRole("link", { name: /Explore Web & mobile apps/ })).toHaveAttribute(
    "href",
    "/services/web-mobile-app-development",
  );

  // Tabs, by click and by arrow keys.
  await deck.getByRole("tab", { name: /Agents/ }).click();
  await expect(deck).toHaveAttribute("data-active", "agent");
  await expect(deck.getByRole("tabpanel")).toContainText("AI agents");
  await expect(deck.getByRole("link", { name: /Explore AI agents/ })).toHaveAttribute(
    "href",
    "/services/ai-agent-development",
  );
  await page.keyboard.press("ArrowRight");
  await expect(deck).toHaveAttribute("data-active", "rag");
  await expect(deck.getByRole("tab", { name: /RAG/ })).toBeFocused();
  await expect(deck.getByRole("link", { name: /Explore RAG assistants/ })).toHaveAttribute(
    "href",
    "/services/rag-development",
  );

  // Clicking a card that peeks out from behind brings it to the front.
  const peeking = page.locator(".hero-card[data-pos='1'] .hero-card__shade");
  // Let the cards finish sliding into their new places before aiming at the peeking strip.
  // Ambient loops inside the scenes (live dots, the map route) never finish, so they don't count.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          !(a.effect instanceof KeyframeEffect && (a.effect.target as Element | null)?.closest(".hero-deck")) ||
          a.effect.getTiming().iterations === Infinity ||
          a.playState !== "running",
      ),
  );
  const box = await peeking.boundingBox();
  await peeking.click({ position: { x: box!.width / 2, y: 12 } });
  await expect(deck).toHaveAttribute("data-active", "apps");

  // Hover and focus pause it; once both leave, it moves on by itself.
  await expect(deck).toHaveAttribute("data-playing", "false");
  await page.locator("body").evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.mouse.move(2, 2);
  await expect(deck).toHaveAttribute("data-playing", "true");
  await expect(deck).toHaveAttribute("data-active", "agent", { timeout: 9_000 });
  expect(consoleErrors).toEqual([]);
});

test("section headings reveal word by word", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#services-title");
  await expect(heading.locator(".word-mask").first()).toBeAttached();
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-inview", "");
  await expect(heading).toContainText("What I can build for you");
});

test("wheel scrolling glides and section links ease into place", async ({ page, consoleErrors }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  // Lenis marks <html> once it's running; reveals no longer need an inline script.
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-reveal-js", "");
  expect(
    await page
      .locator("script:not([src])")
      .evaluateAll((nodes) => nodes.filter((node) => node.textContent?.includes("setAttribute('data-reveal")).length),
  ).toBe(0);

  // One wheel tick: the page eases over several frames instead of jumping.
  await page.mouse.move(640, 500);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(50);
  const early = await page.evaluate(() => window.scrollY);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(390);
  expect(early).toBeLessThan(390);

  // Same-page section link: glides there, lands below the fixed header, updates the hash.
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: /Services/ }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect
    .poll(() => page.locator("#services").evaluate((node) => Math.round(node.getBoundingClientRect().top)), { timeout: 5_000 })
    .toBeGreaterThan(0);
  await expect
    .poll(() => page.locator("#services").evaluate((node) => Math.round(node.getBoundingClientRect().top)), { timeout: 5_000 })
    .toBeLessThan(140);

  // Nested scroll areas keep scrolling on their own.
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.locator(".palette-list")).toHaveAttribute("data-lenis-prevent");
  expect(consoleErrors).toEqual([]);
});

test.describe("closing a case study", () => {
  const recordTypes = (page: Page) =>
    page.evaluate(() => {
      const start = document.startViewTransition.bind(document);
      (window as unknown as { vtTypes: string[] }).vtTypes = [];
      document.startViewTransition = ((arg: StartViewTransitionOptions) => {
        (window as unknown as { vtTypes: string[] }).vtTypes.push(...(arg?.types ?? []));
        return start(arg);
      }) as typeof document.startViewTransition;
    });
  const types = (page: Page) => page.evaluate(() => (window as unknown as { vtTypes: string[] }).vtTypes);

  const openThirdCard = async (page: Page) => {
    await page.goto("/");
    const card = page.locator("#work article").nth(2);
    await card.scrollIntoViewIfNeeded();
    await card.locator("a[href^='/projects/']").click();
    await page.waitForURL(/\/projects\//);
    await expect(page.locator("article .pv")).toBeVisible();
    return card;
  };

  for (const via of ["browser Back", "Work breadcrumb"] as const) {
    test(`${via} shrinks the page back into its card`, async ({ page, consoleErrors }) => {
      const card = await openThirdCard(page);
      await recordTypes(page);
      if (via === "browser Back") await page.goBack();
      else await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Work" }).click();
      await page.waitForURL((url) => url.pathname === "/");
      await expect.poll(() => types(page)).toContain("project-close");
      // Back where it was opened: the card is on screen.
      await expect(card).toBeInViewport();
      expect(consoleErrors).toEqual([]);
    });
  }
});
