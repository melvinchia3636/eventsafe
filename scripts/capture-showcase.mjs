import { chromium } from "playwright";
import fs from "node:fs/promises";

const BASE = "http://localhost:4173";
const OUT = "docs/prototype";

await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });

async function freshPage() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  return { context, page: await context.newPage() };
}

async function login(page, roleName) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: new RegExp(roleName) }).click();
  await page.getByRole("button", { name: /Sign in/i }).click();
  await page.waitForURL((url) => new URL(url).pathname === "/", { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

async function shot(page, file) {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${file}`, fullPage: false });
  console.log("saved", file);
}

async function go(page, path) {
  await page.evaluate((next) => {
    window.history.pushState({}, "", next);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
  await page.waitForTimeout(900);
}

// 3.1a — login
{
  const { context, page } = await freshPage();
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await shot(page, "3-1a-login.png");
  await context.close();
}

// Content Specialist
{
  const { context, page } = await freshPage();
  await login(page, "Content Specialist");
  await shot(page, "3-1b-content-queue.png");

  await go(page, "/app/EVT-2026-0041");
  await shot(page, "3-1c-application-detail.png");

  const checklist = encodeURIComponent("Street Marathon – Harbour City");
  await go(page, `/checklists/${checklist}`);
  await shot(page, "3-1d-checklist-builder.png");

  await go(page, `/checklists/${checklist}/history`);
  await shot(page, "3-1e-version-history.png");
  await context.close();
}

// Compliance Officer
{
  const { context, page } = await freshPage();
  await login(page, "Compliance Officer");
  await shot(page, "3-1f-review-queues.png");

  await go(page, "/review/cr-1");
  await shot(page, "3-1g-version-review.png");

  await go(page, "/assignment/asg-1");
  await shot(page, "3-1h-assignment-review.png");

  await go(page, "/verify/EVT-2026-0041/o-c2");
  await shot(page, "3-1i-item-verification.png");

  await go(page, "/audit");
  await shot(page, "3-1m-audit-trail.png");
  await context.close();
}

// Event Organizer
{
  const { context, page } = await freshPage();
  await login(page, "Event Organizer");
  await shot(page, "3-1j-my-events.png");

  await go(page, "/events/EVT-2026-0041/checklist");
  await shot(page, "3-1k-checklist-confirmation.png");

  await go(page, "/events/EVT-2026-0046/approval");
  await shot(page, "3-1l-release-certificate.png");
  await context.close();
}

await browser.close();
console.log("done");
