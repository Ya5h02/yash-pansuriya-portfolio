import { describe, expect, it } from "vitest";
import { portfolioSeedData } from "@/lib/data/portfolio-seed";
import { portfolioSeedSchema } from "@/lib/schemas/portfolio";

function collectAllStrings(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectAllStrings);
  }
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectAllStrings);
  }
  return [];
}

describe("portfolioSeedData", () => {
  it("passes full Zod schema validation", () => {
    const parsed = portfolioSeedSchema.safeParse(portfolioSeedData);
    expect(parsed.success).toBe(true);
  });

  it("contains exact expected entity counts", () => {
    expect(portfolioSeedData.experiences).toHaveLength(2);
    expect(portfolioSeedData.education).toHaveLength(1);
    expect(portfolioSeedData.technologyCategories).toHaveLength(8);
    expect(portfolioSeedData.projects).toHaveLength(6);
  });

  it("maps every project to its correct employer", () => {
    const employerMap = new Map(
      portfolioSeedData.projects.map((project) => [project.slug, project.employerSlug]),
    );

    expect(employerMap.get("event-management-platform")).toBe(
      "codewinglet-private-limited",
    );
    expect(employerMap.get("dishiv-custom-shopify-e-commerce-platform")).toBe(
      "codewinglet-private-limited",
    );
    expect(employerMap.get("industrial-ai-workflow-automation")).toBe(
      "codewinglet-private-limited",
    );

    expect(employerMap.get("elevate-1crm")).toBe("code-alchemy-pvt-ltd");
    expect(employerMap.get("jukebox-live")).toBe("code-alchemy-pvt-ltd");
    expect(employerMap.get("trainerplan")).toBe("code-alchemy-pvt-ltd");
  });

  it("does not contain double hyphens, em dashes, or en dashes in visible copy", () => {
    const strings = collectAllStrings(portfolioSeedData);
    for (const text of strings) {
      expect(text).not.toContain("--");
      expect(text).not.toContain("—");
      expect(text).not.toContain("–");
    }
  });

  it("keeps phone and unverified optional fields empty", () => {
    expect(portfolioSeedData.profile.phone).toBeNull();
    expect(portfolioSeedData.profile.avatarUrl).toBe("/images/yash-pansuriya.jpg");
    for (const project of portfolioSeedData.projects) {
      expect(project.repoUrl).toBeNull();
      if (project.employerSlug === "codewinglet-private-limited") {
        expect(project.liveUrl).toBeNull();
      } else {
        expect(project.liveUrl).toBeTruthy();
      }
    }
  });
});
