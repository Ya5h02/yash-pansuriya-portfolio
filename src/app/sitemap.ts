import type { MetadataRoute } from "next";
import { getPublicPortfolioData } from "@/lib/services/portfolio-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, seoSettings } = await getPublicPortfolioData();
  const baseUrl = (
    seoSettings.canonicalUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => project.status === "published")
    .map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectRoutes,
  ];
}
