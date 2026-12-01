import { test, expect } from "@playwright/test";

test.describe("Portfolio E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(450);
  });

  test("should load the hero with WebGL shader and primary CTAs", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/Anish Sharma/);
    await expect(page.locator("h1")).toContainText("Anish Sharma");
    await expect(page.locator(".status-dot")).toContainText(
      "Software Developer @ HLTHTek Optimus"
    );
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.locator('a[href="#projects"]').first()).toBeVisible();
    await expect(page.locator('a[href="#contact"]').first()).toBeVisible();
  });

  test("should navigate across sections cleanly", async ({ page }) => {
    await page.locator('nav a[href="#ai-workflow"]').click();
    await page.waitForTimeout(300);
    await expect(page.locator("#ai-workflow")).toBeInViewport();

    await page.locator('nav a[href="#skills"]').click();
    await page.waitForTimeout(300);
    await expect(page.locator("#skills")).toBeInViewport();

    await page.locator('nav a[href="#experience"]').click();
    await page.waitForTimeout(300);
    await expect(page.locator("#experience")).toBeInViewport();

    await page.locator('nav a[href="#projects"]').click();
    await page.waitForTimeout(300);
    await expect(page.locator("#projects")).toBeInViewport();
  });

  test("should default to dark mode and toggle light mode", async ({
    page,
  }) => {
    await page.evaluate(() => localStorage.removeItem("theme"));
    await page.reload();
    await page.waitForTimeout(300);

    const themeToggle = page.locator('button[aria-label="Toggle theme"]').first();
    await expect(themeToggle).toBeVisible();
    await expect(page.locator("html")).not.toHaveClass(/light/);

    await themeToggle.click();
    await page.waitForTimeout(150);
    await expect(page.locator("html")).toHaveClass(/light/);

    await themeToggle.click();
    await page.waitForTimeout(150);
    await expect(page.locator("html")).not.toHaveClass(/light/);
  });

  test("should open Cmd+K Spotlight and run Zsh Shell commands", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /Open Shell/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    const terminalInput = page.locator(".terminal-input");
    await expect(terminalInput).toBeVisible();

    await terminalInput.fill("help");
    await terminalInput.press("Enter");
    await expect(page.locator(".terminal-output").last()).toContainText(
      "AVAILABLE COMMANDS"
    );

    await terminalInput.fill("ai");
    await terminalInput.press("Enter");
    await expect(page.locator(".terminal-output").last()).toContainText(
      "AI-NATIVE ENGINEERING STACK"
    );

    await terminalInput.fill("whoami");
    await terminalInput.press("Enter");
    await expect(page.locator(".terminal-output").last()).toContainText(
      "ANISH SHARMA"
    );

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("should display and filter all 8 projects and open HTLIFE case study", async ({
    page,
  }) => {
    const projects = page.locator("#projects");
    await projects.scrollIntoViewIfNeeded();

    await expect(projects.getByRole("heading", { name: /HTLIFE/i })).toBeVisible();
    await expect(projects.getByRole("heading", { name: /Sochi/i })).toBeVisible();
    await expect(
      projects.locator('a[href="https://sochi.pompano-catla.ts.net/"]')
    ).toBeVisible();
    await expect(projects.getByRole("heading", { name: "CodeRAG" })).toBeVisible();
    await expect(projects.getByRole("heading", { name: "CareerFlow" })).toBeVisible();
    await expect(projects.getByRole("heading", { name: "Nebula Player" })).toBeVisible();
    await expect(projects.getByRole("heading", { name: "PCOSVision" })).toBeVisible();

    await expect(page.locator(".project-card")).toHaveCount(8);

    await projects.getByRole("button", { name: /Case Study/i }).click();
    await expect(page.getByRole("dialog", { name: /HTLIFE/i })).toBeVisible();
    await page.keyboard.press("Escape");

    await projects.getByRole("button", { name: "Healthcare & AI" }).click();
    await expect(page.locator(".project-card")).toHaveCount(3);
  });

  test("should display all production stack layers", async ({ page }) => {
    const skills = page.locator("#skills");
    await skills.scrollIntoViewIfNeeded();
    await expect(skills.getByRole("heading", { name: /Frontend/i })).toBeVisible();
    await expect(skills.getByRole("heading", { name: /Backend/i })).toBeVisible();
    await expect(skills.getByRole("heading", { name: /Databases/i })).toBeVisible();
    await expect(skills.getByRole("heading", { name: /DevSecOps/i })).toBeVisible();
    await expect(skills.getByRole("heading", { name: /Mobile & QA/i })).toBeVisible();
    await expect(skills.getByText(/Claude Code/i)).toBeVisible();
  });

  test("should have zero horizontal overflow on desktop and mobile", async ({
    page,
  }) => {
    const desktopOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBe(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    const mobileOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(0);
  });
});
