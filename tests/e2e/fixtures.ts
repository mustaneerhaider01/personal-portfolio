import { test as base, expect, type Page } from "@playwright/test";

/** Headless GPU/driver chatter that says nothing about the site itself. */
const IGNORED = [
  /GPU stall due to ReadPixels/i,
  /GL Driver Message/i,
  // Sanity Live only allows origins listed in the project's CORS settings. When the
  // suite runs on a port that isn't listed (E2E_PORT), its live connection is blocked.
  ...(process.env.E2E_IGNORE_SANITY_CORS ? [/api\.sanity\.io.*CORS policy/i, /Failed to load resource: net::ERR_FAILED/i] : []),
];

type Fixtures = {
  /** Console errors and uncaught exceptions collected during the test. */
  consoleErrors: string[];
};

export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && !IGNORED.some((pattern) => pattern.test(message.text()))) {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
    await provide(errors);
  },
});

export { expect };

let ipCounter = 0;
/**
 * Gives each test its own client IP for /api/chat, so the per-IP rate limiter
 * doesn't couple parallel tests together.
 */
export async function isolateChatIp(page: Page): Promise<string> {
  const ip = `10.${process.pid % 250}.${Math.floor(++ipCounter / 250)}.${ipCounter % 250}`;
  await page.route("**/api/chat", (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-for": ip } }),
  );
  return ip;
}

export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

/** Scrolls the whole page so lazy and in-view content renders. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
}
