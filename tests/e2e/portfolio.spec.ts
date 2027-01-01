import { expect, test } from "@playwright/test";

const PROJECT_SLUGS = [
  "event-management-platform",
  "industrial-ai-workflow-automation",
  "elevate-1crm",
  "dishiv-custom-shopify-e-commerce-platform",
  "jukebox-live",
  "trainerplan",
];

const VIEWPORT_WIDTHS = [320, 390, 768, 1024, 1440];

test.describe("Portfolio Public & Auth E2E", () => {
  test("renders all 7 navigation links in exact order and core hero content", async ({
    page,
  }) => {
    await page.goto("/");

    const navLinks = page.locator(
      "header nav[aria-label='Primary navigation'] a",
    );
    await expect(navLinks).toHaveText([
      "Home",
      "About",
      "Technologies",
      "Experience",
      "Education",
      "Projects",
      "Contact",
    ]);

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Yash Pansuriya",
    );
  });

  test("filters technologies and projects cleanly", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("tab", { name: "Backend & APIs" }).click();
    await expect(page.getByText("NestJS").first()).toBeVisible();

    await page.getByRole("tab", { name: "Featured" }).click();
    await expect(
      page.getByText("Event Management Platform").first(),
    ).toBeVisible();
  });

  test("serves all 6 project detail pages and returns 404 for invalid slug", async ({
    page,
  }) => {
    for (const slug of PROJECT_SLUGS) {
      const response = await page.goto(`/projects/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(
        page.getByRole("link", { name: "Back to projects" }),
      ).toBeVisible();
    }

    const notFoundResponse = await page.goto(
      "/projects/non-existent-project-slug",
    );
    expect(notFoundResponse?.status()).toBe(404);
  });

  test("validates contact form inputs and preserves user input on error", async ({
    page,
  }) => {
    await page.goto("/#contact");

    await page.getByRole("textbox", { name: "Name" }).fill("Yash Tester");
    await page.getByRole("textbox", { name: "Email" }).fill("invalid-email");
    await page.getByRole("textbox", { name: "Message" }).fill("Short");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByText("Please enter a valid email address"),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue(
      "Yash Tester",
    );
  });

  test("redirects unauthorized /admin requests to /admin/login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(
      page.getByRole("heading", { name: "Admin Sign In" }),
    ).toBeVisible();
  });

  test("has no horizontal overflow across responsive viewport widths", async ({
    page,
  }) => {
    await page.goto("/");
    for (const width of VIEWPORT_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
        );
      });
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(
        false,
      );
    }
  });
});
