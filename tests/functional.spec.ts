import { test, expect, type Page } from "@playwright/test";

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

test.describe("Functional test suite — EventSafe prototype", () => {
  test("FT-01 content specialist signs in and lands on the application queue", async ({ page }) => {
    await login(page, "Content Specialist");
    await expect(page.locator("body")).toContainText("Event Application");
  });

  test("FT-02 application detail shows the event, suggested checklists and documents", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, "/app/EVT-2026-0041");
    await expect(page.locator("body")).toContainText("Harbour City Night Run");
    await expect(page.locator("body")).toContainText("Suggested checklists");
  });

  test("FT-03 checklist builder loads sections, items and field palette", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, `/checklists/${CHECKLIST}`);
    await expect(page.locator("body")).toContainText("Checklist name");
    await expect(page.locator("body")).toContainText(/field types/i);
  });

  test("FT-04 checklist version history loads", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, `/checklists/${CHECKLIST}/history`);
    await expect(page.locator("body")).toContainText(/Version history/i);
  });

  test("FT-05 content specialist cannot open the compliance verification route", async ({ page }) => {
    await login(page, "Content Specialist");
    await go(page, "/verify/EVT-2026-0041");
    expect(new URL(page.url()).pathname).not.toBe("/verify/EVT-2026-0041");
  });

  test("FT-06 compliance officer signs in and lands on the review queues", async ({ page }) => {
    await login(page, "Compliance Officer");
    await expect(page.locator("body")).toContainText("Review Queues");
  });

  test("FT-07 checklist version review page loads a pending version", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/review/cr-1");
    await expect(page.locator("body")).toContainText("City Half Marathon");
  });

  test("FT-08 checklist assignment review page loads the pending assignment", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/assignment/asg-1");
    await expect(page.locator("body")).toContainText("Standard Road Event");
  });

  test("FT-09 event verification page groups confirmed items and offers bulk verification", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/verify/EVT-2026-0041");
    await expect(page.locator("body")).toContainText("Verify all confirmed");
  });

  test("FT-10 audit trail reports an intact hash chain", async ({ page }) => {
    await login(page, "Compliance Officer");
    await go(page, "/audit");
    await expect(page.locator("body")).toContainText("All audit chains intact");
  });

  test("FT-11 event organizer signs in and lands on My Events", async ({ page }) => {
    await login(page, "Event Organizer");
    await expect(page.locator("body")).toContainText("My Events");
  });

  test("FT-12 submit event application modal opens with required fields", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/SUBMIT");
    await expect(page.locator("body")).toContainText("Submit an event application");
  });

  test("FT-13 checklist confirmation exposes the Yes/No toggle", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/events/EVT-2026-0041/checklist");
    await expect(page.locator("body")).toContainText("Select an answer");
  });

  test("FT-14 cleared event exposes the release certificate", async ({ page }) => {
    await login(page, "Event Organizer");
    await go(page, "/events/EVT-2026-0046/approval");
    await expect(page.locator("body")).toContainText("Certificate of Release");
  });
});
