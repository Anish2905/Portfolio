import { test, expect } from "@playwright/test";

test.describe("Portfolio E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(450);
  });

  test("should load the hero with single main landmark, WebGL shader, kinetic glyph matrix, and primary CTAs", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    });

    await expect(page).toHaveTitle(/Anish Sharma/);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Anish Sharma");
    await expect(page.locator(".status-dot")).toContainText(
      "Software Developer @ HLTHTek Optimus"
    );
    await expect(page.getByTestId("backdrop-shader-canvas")).toBeVisible();
    const matrixRegion = page.getByRole("region", {
      name: "Interactive kinetic glyph matrix field",
    });
    await expect(matrixRegion).toBeVisible();

    const matrixCanvas = page.getByTestId("hero-prism-canvas").locator("canvas");
    await expect(matrixCanvas).toBeVisible();
    const hasPaintedGlyphs = await matrixCanvas.evaluate((el) => {
      const c = el as HTMLCanvasElement;
      if (c.width <= 0 || c.height <= 0) return false;
      const ctx = c.getContext("2d");
      if (!ctx) return false;
      const sample = ctx.getImageData(0, 0, Math.min(200, c.width), Math.min(200, c.height)).data;
      for (let i = 3; i < sample.length; i += 4) {
        if ((sample.at(i) ?? 0) > 0) return true;
      }
      return false;
    });
    expect(hasPaintedGlyphs).toBe(true);

    const box = await matrixRegion.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.5);
      await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.5);
    }

    await expect(page.locator('a[href="#projects"]').first()).toBeVisible();
    await expect(page.locator('a[href="#contact"]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("should navigate across sections cleanly", async ({ page }) => {
    await page.locator('nav a[href="#ai-workflow"]').click();
    await page.waitForTimeout(320);
    await expect(page.locator("#ai-workflow")).toBeInViewport();

    await page.locator('nav a[href="#skills"]').click();
    await page.waitForTimeout(320);
    await expect(page.locator("#skills")).toBeInViewport();

    await page.locator('nav a[href="#experience"]').click();
    await page.waitForTimeout(320);
    await expect(page.locator("#experience")).toBeInViewport();

    await page.locator('nav a[href="#projects"]').click();
    await page.waitForTimeout(320);
    await expect(page.locator("#projects")).toBeInViewport();
  });

  test("should switch AgenticWorkflow tabs and render the live topology stage", async ({
    page,
  }) => {
    const aiSection = page.locator("#ai-workflow");
    await aiSection.scrollIntoViewIfNeeded();

    await expect(
      aiSection.getByRole("region", { name: "Live 3D agent and AST workflow graph" })
    ).toBeVisible();
    await expect(page.getByTestId("agent-graph-canvas").locator("canvas")).toBeVisible();

    const graphifyTab = aiSection.getByRole("tab", { name: /Graphify AST Graphs/i });
    await graphifyTab.click();
    await expect(graphifyTab).toHaveAttribute("aria-selected", "true");
    await expect(aiSection.locator("#ai-pillar-panel")).toContainText("Graphify AST");

    const mcpTab = aiSection.getByRole("tab", { name: /MCP Servers & Browser QA/i });
    await mcpTab.click();
    await expect(mcpTab).toHaveAttribute("aria-selected", "true");
    await expect(aiSection.locator("#ai-pillar-panel")).toContainText("Live MCPs");
  });

  test("should default to dark mode, toggle light mode, and persist across reload", async ({
    page,
  }) => {
    await page.evaluate(() => localStorage.removeItem("theme"));
    await page.reload();
    await page.waitForTimeout(300);

    const themeToggle = page.locator('button[aria-label="Toggle theme"]').first();
    await expect(themeToggle).toBeVisible();
    await expect(page.locator("html")).not.toHaveClass(/light/);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#050608"
    );

    await themeToggle.click();
    await page.waitForTimeout(150);
    await expect(page.locator("html")).toHaveClass(/light/);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#f7f6f2"
    );

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/light/);

    await themeToggle.click();
    await page.waitForTimeout(150);
    await expect(page.locator("html")).not.toHaveClass(/light/);
  });

  test("should open Cmd+K Spotlight, enforce accessible tabs, and run Zsh Shell commands", async ({
    page,
  }) => {
    const shellBtn = page.getByRole("button", { name: /Open Shell/i });
    await shellBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("tab", { name: "Zsh Shell" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    const terminalInput = page.locator(".terminal-input");
    await expect(terminalInput).toHaveAttribute("aria-label", /.+/);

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

    // Wheel scroll inside overflowing modal shell must work while background scroll remains locked
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const shellBody = dialog.getByTestId("shell-scroll-body");
    const innerScrollBefore = await shellBody.evaluate((el) => el.scrollTop);
    expect(innerScrollBefore).toBeGreaterThan(0);
    await shellBody.hover();
    await page.mouse.wheel(0, -220);
    await page.waitForTimeout(120);
    const innerScrollAfter = await shellBody.evaluate((el) => el.scrollTop);
    expect(innerScrollAfter).toBeLessThan(innerScrollBefore);

    // Wheel over backdrop edge must NOT scroll the underlying document
    await page.mouse.move(16, 16);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(120);
    const scrollAfterBackdropWheel = await page.evaluate(() => window.scrollY);
    expect(scrollAfterBackdropWheel).toBe(scrollBefore);

    // Spotlight jump opened from Hero button must navigate to #projects without focus snapback
    await dialog.getByRole("tab", { name: "Spotlight", exact: true }).click();
    await dialog.getByRole("option", { name: /Jump to Projects/i }).click();
    await page.waitForTimeout(450);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("#projects")).toBeInViewport();

    // Re-open via shortcut and verify Escape closes cleanly
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("should display all 4 experience roles openly", async ({ page }) => {
    const exp = page.locator("#experience");
    await exp.scrollIntoViewIfNeeded();
    await expect(exp.getByRole("heading", { name: "Software Developer", exact: true })).toBeVisible();
    await expect(exp.getByRole("heading", { name: "Software Developer Intern" })).toBeVisible();
    await expect(exp.getByRole("heading", { name: "Process Associate" })).toBeVisible();
    await expect(exp.getByRole("heading", { name: "Junior Researcher (Intern)" })).toBeVisible();
  });

  test("should display and step through all 6 curated projects, shuffle Sochi deck, open HTLIFE modal, and filter cleanly", async ({
    page,
  }) => {
    const projects = page.locator("#projects");
    await page.locator('nav a[href="#projects"]').click();
    await expect(async () => {
      const top = await projects.evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeLessThanOrEqual(110);
    }).toPass({ timeout: 3500 });

    await expect(page.locator(".project-card")).toHaveCount(6);
    await expect(projects.getByText("CINEMA REEL // 01 / 06")).toBeVisible();
    await expect(projects.getByRole("heading", { name: /HTLIFE/i })).toBeVisible();
    await expect(projects.getByRole("heading", { name: /Sochi/i })).toBeVisible();
    await expect(
      projects.locator('a[href="https://sochi.pompano-catla.ts.net/"]')
    ).toBeVisible();

    await projects.getByRole("button", { name: /Shuffle Deck/i }).click();
    await expect(projects.getByText(/Playable Deck \/\/ 2 of 3/i)).toBeVisible();
    await expect(
      projects.getByTestId("sochi-draggable-card").getByText("Never Have I Ever", { exact: true })
    ).toBeVisible();
    await page.waitForTimeout(340);

    // Drag-flicking Sochi deck card horizontally should transition to the next card
    const deckCard = projects.getByTestId("sochi-draggable-card");
    await deckCard.hover();
    const deckBox = await deckCard.boundingBox();
    expect(deckBox).not.toBeNull();
    if (deckBox) {
      await page.mouse.move(deckBox.x + deckBox.width * 0.8, deckBox.y + deckBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(deckBox.x + deckBox.width * 0.1, deckBox.y + deckBox.height / 2, {
        steps: 8,
      });
      await page.waitForTimeout(30);
      await page.mouse.up();
      await expect(projects.getByText(/Playable Deck \/\/ 3 of 3/i)).toBeVisible({
        timeout: 5000,
      });
    }

    // Pinned cards (including the tallest Sochi deck card) must fit inside 720px height
    const secondCardBox = await projects.locator(".project-card").nth(1).boundingBox();
    expect(secondCardBox).not.toBeNull();
    if (secondCardBox) {
      expect(secondCardBox.y + secondCardBox.height).toBeLessThanOrEqual(720);
    }

    await projects.getByRole("button", { name: /Case Study/i }).click();
    const caseStudyDialog = page.getByRole("dialog", { name: /HTLIFE/i });
    await expect(caseStudyDialog).toBeVisible();

    // Navbar must not paint or capture hits over the open HTLIFE modal backdrop
    const topCenterIsDialog = await page.evaluate(() => {
      const el = document.elementFromPoint(window.innerWidth / 2, 24);
      return Boolean(el?.closest('[role="dialog"]'));
    });
    expect(topCenterIsDialog).toBe(true);

    await caseStudyDialog.getByRole("button", { name: /JSONB Regimen/i }).click();
    await expect(caseStudyDialog).toContainText("immutable PostgreSQL JSONB cycle snapshots");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /HTLIFE/i })).toHaveCount(0);

    // Step across the desktop cinema reel to verify remaining cards reach the viewport cleanly
    const nextBtn = projects.getByRole("button", { name: "Next project in reel" });
    for (let step = 0; step < 5; step++) {
      if (await nextBtn.isEnabled()) {
        await nextBtn.click();
        await page.waitForTimeout(420);
      }
    }

    // Verify pinned heading clears the fixed floating navbar without overlap
    const navBox = await page.locator("nav").boundingBox();
    const headingBox = await projects
      .getByRole("heading", { name: /Featured Projects\./i })
      .boundingBox();
    expect(navBox).not.toBeNull();
    expect(headingBox).not.toBeNull();
    if (navBox && headingBox) {
      expect(headingBox.y).toBeGreaterThanOrEqual(navBox.y + navBox.height);
    }

    await expect(projects.getByRole("heading", { name: "PCOSVision" })).toBeInViewport();
    await expect(projects.getByRole("heading", { name: "CodeRAG" })).toBeAttached();
    await expect(projects.getByRole("heading", { name: "CareerFlow" })).toBeAttached();
    await expect(
      projects.locator('a[href="https://job-tracker-gamma-liard.vercel.app"]')
    ).toBeAttached();
    await expect(projects.getByRole("heading", { name: "Nebula Player" })).toBeAttached();

    // Keyboard Shift+Tab focus onto a scrolled-off earlier reel card must slide it cleanly into view
    await projects.locator(".project-card").nth(4).locator("a").first().focus();
    await page.keyboard.press("Shift+Tab");
    await page.waitForTimeout(420);
    await expect(
      projects.locator('a[href="https://job-tracker-gamma-liard.vercel.app"]')
    ).toBeInViewport();

    // Switching filters mid-reel must collapse pinned space cleanly without losing #projects
    await projects.getByRole("button", { name: "AI & Healthcare" }).click();
    await expect(page.locator(".project-card")).toHaveCount(3);
    await expect(projects).toBeInViewport();

    await projects.getByRole("button", { name: "Web & Apps" }).click();
    await expect(page.locator(".project-card")).toHaveCount(3);
    await expect(projects).toBeInViewport();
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

  test("should have zero horizontal overflow on desktop, tablet, and mobile and close mobile menu on Escape", async ({
    page,
  }) => {
    const desktopOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBe(0);

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(200);
    const tabletOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(tabletOverflow).toBe(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    const mobileOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(0);

    await page.getByRole("button", { name: "Toggle mobile menu" }).click();
    await expect(page.getByRole("link", { name: "Open Resume" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("link", { name: "Open Resume" })).toHaveCount(0);
  });

  test("should render cleanly with zero console errors under prefers-reduced-motion", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(300);

    await expect(page.locator("h1")).toContainText("Anish Sharma");
    await expect(page.locator(".project-card")).toHaveCount(6);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
});
