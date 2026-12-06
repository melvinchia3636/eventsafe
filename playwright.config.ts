import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4173",
    viewport: { width: 1440, height: 900 },
    channel: "chrome",
    headless: true,
  },
  webServer: {
    command: "bun run dev -- --port 4173 --strictPort",
    url: "http://localhost:4173/login",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
