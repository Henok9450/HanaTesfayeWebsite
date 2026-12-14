import type { MetadataRoute } from "next";
import { ContentType, PublishStatus, Visibility } from "@prisma/client";
import { locales } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { prisma } from "@/lib/db";

const staticRoutes = [
  "",
  "/about",
  "/practice-areas",
  "/approach",
  "/insights",
  "/perspectives",
  "/practical-notes",
  "/articles",
  "/selected-experience",
  "/faq",
  "/contact",
  "/privacy-policy",
  "/legal-disclaimer",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  try {
    const [publishedContent, publishedPortfolio] = await Promise.all([
      prisma.contentItem.findMany({
        where: { status: PublishStatus.PUBLISHED },
        select: { slug: true, type: true, updatedAt: true },
      }),
      prisma.portfolioEntry.findMany({
        where: {
          status: PublishStatus.PUBLISHED,
          visibility: Visibility.PUBLIC,
          confidentialityConfirmed: true,
        },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    for (const item of publishedContent) {
      const seg =
        item.type === ContentType.PERSPECTIVE
          ? "perspectives"
          : item.type === ContentType.PRACTICAL_NOTE
            ? "practical-notes"
            : "articles";
      for (const locale of locales) {
        entries.push({
          url: `${siteConfig.siteUrl}/${locale}/${seg}/${item.slug}`,
          lastModified: item.updatedAt,
          changeFrequency: "monthly",
          priority: 0.7,
          alternates: {
            languages: {
              en: `${siteConfig.siteUrl}/en/${seg}/${item.slug}`,
              am: `${siteConfig.siteUrl}/am/${seg}/${item.slug}`,
            },
          },
        });
      }
    }

    for (const p of publishedPortfolio) {
      for (const locale of locales) {
        entries.push({
          url: `${siteConfig.siteUrl}/${locale}/selected-experience/${p.slug}`,
          lastModified: p.updatedAt,
          changeFrequency: "monthly",
          priority: 0.65,
          alternates: {
            languages: {
              en: `${siteConfig.siteUrl}/en/selected-experience/${p.slug}`,
              am: `${siteConfig.siteUrl}/am/selected-experience/${p.slug}`,
            },
          },
        });
      }
    }
  } catch {
    // Fallback gracefully if DB is unavailable during static build
  }

  return entries;
}
