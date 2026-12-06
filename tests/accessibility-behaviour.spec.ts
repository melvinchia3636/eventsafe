import { test, expect, type Page } from "@playwright/test";

async function loginWithMouse(page: Page, role: string) {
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

test.describe("Accessibility behaviour checks", () => {
  test("keyboard-only sign-in reaches the primary workspace", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });

    let foundAccount = false;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const text = await page.evaluate(() => document.activeElement?.textContent ?? "");
      if (text.includes("Content Specialist")) {
        foundAccount = true;
        break;
      }
    }
    expect(foundAccount).toBe(true);
    await page.keyboard.press("Enter");

    let foundSubmit = false;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const text = await page.evaluate(() => document.activeElement?.textContent ?? "");
      if (text.includes("Sign in")) {
        foundSubmit = true;
        break;
      }
    }
    expect(foundSubmit).toBe(true);
    await page.keyboard.press("Enter");
    await page.waitForURL((url) => new URL(url).pathname === "/");
    await expect(page.locator("body")).toContainText("Event Application");
  });

  test("focused buttons expose a visible focus indicator", async ({ page }) => {
    await loginWithMouse(page, "Content Specialist");
    const button = page.locator("input").first();

    const before = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        boxShadow: style.boxShadow,
      };
    });

    await button.focus();
    const after = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        boxShadow: style.boxShadow,
      };
    });

    const changed =
      after.outlineStyle !== before.outlineStyle ||
      after.outlineWidth !== before.outlineWidth ||
      after.boxShadow !== before.boxShadow;
    const hasRing =
      after.outlineStyle !== "none" && after.outlineWidth !== "0px";
    expect(changed || hasRing || after.boxShadow !== "none").toBe(true);
  });

  test("invalid application shows text errors below the fields", async ({ page }) => {
    await loginWithMouse(page, "Event Organizer");
    await go(page, "/SUBMIT");
    await page.getByRole("button", { name: /Submit application/i }).click();

    const error = page.getByRole("alert").filter({ hasText: "Enter the event name" });
    await expect(error).toBeVisible();

    const input = page.getByLabel(/Event name/);
    const inputBox = await input.boundingBox();
    const errorBox = await error.boundingBox();
    expect(inputBox).not.toBeNull();
    expect(errorBox).not.toBeNull();
    expect(errorBox!.y).toBeGreaterThan(inputBox!.y);
  });

  test("status indicators use text and an icon, not colour alone", async ({ page }) => {
    await loginWithMouse(page, "Compliance Officer");
    await go(page, "/audit");
    const chip = page.locator("span").filter({ hasText: "Verified" }).first();
    await expect(chip).toBeVisible();
    await expect(chip.locator("svg")).toHaveCount(1);
    await expect(chip).toContainText("Verified");
  });

  test("200% text resize does not introduce horizontal overflow", async ({ page }) => {
    await loginWithMouse(page, "Content Specialist");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);
    await expect(page.locator("body")).toContainText("Event Application");
  });
});
