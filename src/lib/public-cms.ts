import { ContentType, PublishStatus, Visibility } from "@prisma/client";
import { prisma } from "./db";
import { getCurrentAdmin } from "./auth";
import { promoteScheduledContent } from "./cms";
import { getDictionary } from "@/content";
import { Locale } from "./i18n";
import type { SiteDictionary } from "@/content/types";

export interface PublicContentItem {
  id: string;
  type: ContentType;
  slug: string;
  status: PublishStatus;
  featured: boolean;
  featuredHome: boolean;
  readTimeMinutes: number;
  authorName: string;
  legalTopic: string;
  publishedAt: string;
  categoryName: string;
  categorySlug: string;
  tags: string[];
  coverImage: string;
  coverAlt: string;
  title: string;
  excerpt: string;
  bodyHtml: string;
  quotations: string;
  references: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
}

export interface PublicPortfolioItem {
  id: string;
  slug: string;
  yearOrDate: string;
  industry: string;
  servicesInvolved: string;
  clientDisplay: string | null; // null if anonymized
  categoryName: string;
  coverImage: string;
  coverAlt: string;
  title: string;
  summary: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export async function getEffectiveDictionary(
  locale: Locale,
  previewSlug?: string
): Promise<SiteDictionary> {
  const base = getDictionary(locale);
  const canPreview = previewSlug ? Boolean(await getCurrentAdmin()) : false;

  try {
    const pages = await prisma.websitePage.findMany({
      include: { translations: { where: { locale } } },
    });

    const merged: SiteDictionary = structuredClone(base);

    for (const p of pages) {
      const tr = p.translations[0];
      if (!tr) continue;
      const rawJson =
        canPreview && previewSlug === p.slug && tr.draftJson
          ? tr.draftJson
          : tr.contentJson;

      try {
        const parsed = JSON.parse(rawJson);
        if (p.slug === "home") merged.home = { ...merged.home, ...parsed };
        else if (p.slug === "about") merged.about = { ...merged.about, ...parsed };
        else if (p.slug === "practice-areas")
          merged.practicePage = { ...merged.practicePage, ...parsed };
        else if (p.slug === "approach")
          merged.approachPage = { ...merged.approachPage, ...parsed };
        else if (p.slug === "faq") merged.faqPage = { ...merged.faqPage, ...parsed };
        else if (p.slug === "contact")
          merged.contactPage = { ...merged.contactPage, ...parsed };
        else if (p.slug === "footer") merged.footer = { ...merged.footer, ...parsed };
        else if (p.slug === "navigation") merged.nav = { ...merged.nav, ...parsed };
      } catch {
        // Ignore malformed JSON and retain fallback dictionary
      }
    }

    return merged;
  } catch {
    return base;
  }
}

export async function getPublicContentList({
  locale,
  type,
  featuredHomeOnly = false,
}: {
  locale: Locale;
  type?: ContentType;
  featuredHomeOnly?: boolean;
}): Promise<PublicContentItem[]> {
  try {
    await promoteScheduledContent().catch(() => 0);

    const items = await prisma.contentItem.findMany({
      where: {
        status: PublishStatus.PUBLISHED,
        ...(type ? { type } : {}),
        ...(featuredHomeOnly ? { featuredHome: true } : {}),
      },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      include: {
        category: true,
        featuredImage: true,
        translations: true,
        tags: { include: { tag: true } },
      },
    });

    return items.map((item) => {
      const tr =
        item.translations.find((t) => t.locale === locale) ||
        item.translations.find((t) => t.locale === "en");

      return {
        id: item.id,
        type: item.type,
        slug: item.slug,
        status: item.status,
        featured: item.featured,
        featuredHome: item.featuredHome,
        readTimeMinutes: item.readTimeMinutes,
        authorName: item.authorName,
        legalTopic: item.legalTopic,
        publishedAt: (item.publishedAt ?? item.createdAt).toISOString().split("T")[0],
        categoryName:
          locale === "am"
            ? item.category?.nameAm || item.category?.nameEn || ""
            : item.category?.nameEn || "",
        categorySlug: item.category?.slug || "",
        tags: item.tags.map((t) =>
          locale === "am" ? t.tag.nameAm || t.tag.nameEn : t.tag.nameEn
        ),
        coverImage: item.featuredImage?.url || "/images/insights-cover.jpg",
        coverAlt:
          (locale === "am"
            ? item.featuredImage?.altTextAm
            : item.featuredImage?.altTextEn) ||
          tr?.title ||
          "Editorial cover",
        title: tr?.title || item.slug,
        excerpt: tr?.excerpt || "",
        bodyHtml: tr?.bodyHtml || "",
        quotations: tr?.quotations || "",
        references: tr?.references || "",
        seoTitle: tr?.seoTitle || tr?.title || "",
        seoDescription: tr?.seoDescription || tr?.excerpt || "",
        canonicalUrl: tr?.canonicalUrl || "",
      };
    });
  } catch {
    return [];
  }
}

export async function getPublicContentBySlug({
  locale,
  slug,
  type,
  allowPreview = false,
  forMetadata = false,
}: {
  locale: Locale;
  slug: string;
  type?: ContentType;
  allowPreview?: boolean;
  forMetadata?: boolean;
}): Promise<PublicContentItem | null> {
  if (!forMetadata) {
    await promoteScheduledContent().catch(() => 0);
  }

  const isAdmin = allowPreview ? Boolean(await getCurrentAdmin()) : false;

  const item = await prisma.contentItem.findFirst({
    where: {
      slug,
      ...(type ? { type } : {}),
      ...(isAdmin ? {} : { status: PublishStatus.PUBLISHED }),
    },
    include: {
      category: true,
      featuredImage: true,
      translations: true,
      tags: { include: { tag: true } },
    },
  });

  if (!item) return null;

  const tr =
    item.translations.find((t) => t.locale === locale) ||
    item.translations.find((t) => t.locale === "en");

  return {
    id: item.id,
    type: item.type,
    slug: item.slug,
    status: item.status,
    featured: item.featured,
    featuredHome: item.featuredHome,
    readTimeMinutes: item.readTimeMinutes,
    authorName: item.authorName,
    legalTopic: item.legalTopic,
    publishedAt: (item.publishedAt ?? item.createdAt).toISOString().split("T")[0],
    categoryName:
      locale === "am"
        ? item.category?.nameAm || item.category?.nameEn || ""
        : item.category?.nameEn || "",
    categorySlug: item.category?.slug || "",
    tags: item.tags.map((t) =>
      locale === "am" ? t.tag.nameAm || t.tag.nameEn : t.tag.nameEn
    ),
    coverImage: item.featuredImage?.url || "/images/insights-cover.jpg",
    coverAlt:
      (locale === "am"
        ? item.featuredImage?.altTextAm
        : item.featuredImage?.altTextEn) ||
      tr?.title ||
      "Editorial cover",
    title: tr?.title || item.slug,
    excerpt: tr?.excerpt || "",
    bodyHtml: tr?.bodyHtml || "",
    quotations: tr?.quotations || "",
    references: tr?.references || "",
    seoTitle: tr?.seoTitle || tr?.title || "",
    seoDescription: tr?.seoDescription || tr?.excerpt || "",
    canonicalUrl: tr?.canonicalUrl || "",
  };
}

export async function getPublicPortfolioList(
  locale: Locale
): Promise<PublicPortfolioItem[]> {
  const rows = await prisma.portfolioEntry.findMany({
    where: {
      status: PublishStatus.PUBLISHED,
      visibility: Visibility.PUBLIC,
      confidentialityConfirmed: true,
    },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    include: {
      category: true,
      featuredImage: true,
      translations: true,
    },
  });

  return rows.map((row) => {
    const tr =
      row.translations.find((t) => t.locale === locale) ||
      row.translations.find((t) => t.locale === "en");

    return {
      id: row.id,
      slug: row.slug,
      yearOrDate: row.yearOrDate,
      industry: row.industry,
      servicesInvolved: row.servicesInvolved,
      clientDisplay: row.isAnonymized ? null : row.clientName || null,
      categoryName:
        locale === "am"
          ? row.category?.nameAm || row.category?.nameEn || ""
          : row.category?.nameEn || "",
      coverImage: row.featuredImage?.url || "/images/office-placeholder.jpg",
      coverAlt: tr?.title || row.slug,
      title: tr?.title || row.slug,
      summary: tr?.summary || "",
      description: tr?.description || "",
      seoTitle: tr?.seoTitle || tr?.title || "",
      seoDescription: tr?.seoDescription || tr?.summary || "",
    };
  });
}

export async function getPublicPortfolioBySlug(
  locale: Locale,
  slug: string
): Promise<PublicPortfolioItem | null> {
  const row = await prisma.portfolioEntry.findFirst({
    where: {
      slug,
      status: PublishStatus.PUBLISHED,
      visibility: Visibility.PUBLIC,
      confidentialityConfirmed: true,
    },
    include: {
      category: true,
      featuredImage: true,
      translations: true,
    },
  });

  if (!row) return null;

  const tr =
    row.translations.find((t) => t.locale === locale) ||
    row.translations.find((t) => t.locale === "en");

  return {
    id: row.id,
    slug: row.slug,
    yearOrDate: row.yearOrDate,
    industry: row.industry,
    servicesInvolved: row.servicesInvolved,
    clientDisplay: row.isAnonymized ? null : row.clientName || null,
    categoryName:
      locale === "am"
        ? row.category?.nameAm || row.category?.nameEn || ""
        : row.category?.nameEn || "",
    coverImage: row.featuredImage?.url || "/images/office-placeholder.jpg",
    coverAlt: tr?.title || row.slug,
    title: tr?.title || row.slug,
    summary: tr?.summary || "",
    description: tr?.description || "",
    seoTitle: tr?.seoTitle || tr?.title || "",
    seoDescription: tr?.seoDescription || tr?.summary || "",
  };
}
