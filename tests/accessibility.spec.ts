import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const CHECKLIST = encodeURIComponent("Street Marathon – Harbour City");

async function login(page: Page, role: string) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: new RegExp(role) }).click();
  await page.getByRole("button", { name: /Sign in/i }).click();
  await page.waitForURL((url) => new URL(url).pathname === "/");
  await page.waitForLoadState("networkidle");
}

async function go(page: Page, path: string) {
  await page.evaluate((next) => {
    window.history.pushState({}, "", next);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
  await page.waitForTimeout(700);
}

async function analyze(page: Page) {
  return new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
}

test.describe("Accessibility — WCAG 2.1 A/AA", () => {
  test("login page", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("content specialist application queue", async ({ page }) => {
    await login(page, "Content Specialist");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("application detail", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, "/app/EVT-2026-0041");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("checklist builder", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, `/checklists/${CHECKLIST}`);
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("compliance review queues", async ({ page }) => {
    await login(page, "Compliance Officer");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("checklist assignment review", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/assignment/asg-1");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("event verification", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/verify/EVT-2026-0041");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("audit trail", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/audit");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("submit event application", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/SUBMIT");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("checklist confirmation", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/events/EVT-2026-0041/checklist");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });

  test("release certificate", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/events/EVT-2026-0046/approval");
    const results = await analyze(page);
    expect(results.violations).toEqual([]);
  });
});
