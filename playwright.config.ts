import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3000);
const MOCK_PORT = 4010;

/**
 * E2E tests run against the production build (`npm run build` first).
 * The chat route talks to a local mock of the Anthropic API (tests/e2e/mock-anthropic.mjs),
 * so no API key is needed and nothing is billed.
 *
 * Port 3000 is used because it's an allowed CORS origin for Sanity Live.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Each page runs a software-rendered WebGL scene; more parallel browsers starve the CPU and cause timeouts.
  workers: 2,
  reporter: [["list"]],
  timeout: 45_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node tests/e2e/mock-anthropic.mjs",
      url: `http://localhost:${MOCK_PORT}/__health`,
      reuseExistingServer: false,
      env: { MOCK_ANTHROPIC_PORT: String(MOCK_PORT) },
    },
    {
      command: `npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ANTHROPIC_API_KEY: "test-key",
        ANTHROPIC_BASE_URL: `http://localhost:${MOCK_PORT}`,
      },
    },
  ],
});
