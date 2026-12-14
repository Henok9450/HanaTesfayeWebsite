import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { siteConfig } from "@/config/site";

const staticRoutes = [
  "",
  "/about",
  "/practice-areas",
  "/approach",
  "/insights",
  "/faq",
  "/contact",
  "/privacy-policy",
  "/legal-disclaimer",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    for (const locale of locales) {
      entries.push({
        url: `${siteConfig.siteUrl}/${locale}${route}`,
        lastModified: new Date("2026-12-14"),
        changeFrequency: route === "/insights" || route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1.0 : 0.8,
        alternates: {
          languages: {
            en: `${siteConfig.siteUrl}/en${route}`,
            am: `${siteConfig.siteUrl}/am${route}`,
          },
        },
      });
    }
  }

  const enArticles = getDictionary("en").insightsPage.articles;
  for (const article of enArticles) {
    for (const locale of locales) {
      entries.push({
        url: `${siteConfig.siteUrl}/${locale}/insights/${article.slug}`,
        lastModified: new Date(article.publishedAt),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: {
            en: `${siteConfig.siteUrl}/en/insights/${article.slug}`,
            am: `${siteConfig.siteUrl}/am/insights/${article.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
