import { ContentType } from "@prisma/client";
import { prisma } from "./db";
import type { ContentRow } from "@/components/admin/ContentManager";

export async function getAdminContentRows(type?: ContentType): Promise<ContentRow[]> {
  const items = await prisma.contentItem.findMany({
    where: type ? { type } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { nameEn: true } },
      translations: { select: { locale: true, title: true } },
    },
  });

  return items.map((item) => ({
    id: item.id,
    type: item.type,
    slug: item.slug,
    status: item.status,
    featured: item.featured,
    featuredHome: item.featuredHome,
    updatedAt: item.updatedAt.toISOString(),
    publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
    category: item.category,
    translations: item.translations,
  }));
}

export async function getEditorLookups() {
  const [categories, tags, mediaAssets] = await Promise.all([
    prisma.category.findMany({
      orderBy: { nameEn: "asc" },
      select: { id: true, nameEn: true },
    }),
    prisma.tag.findMany({
      orderBy: { nameEn: "asc" },
      select: { id: true, nameEn: true },
    }),
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, url: true },
    }),
  ]);
  return { categories, tags, mediaAssets };
}
