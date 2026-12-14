import { NextResponse } from "next/server";
import { z } from "zod";
import { ContentType, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { sanitizeHtml, slugify, verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

const translationSchema = z.object({
  title: z.string().trim().min(1),
  excerpt: z.string().optional().default(""),
  bodyHtml: z.string().optional().default(""),
  quotations: z.string().optional().default(""),
  references: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
  canonicalUrl: z.string().optional().default(""),
  ogImageUrl: z.string().optional().default(""),
});

const amTranslationSchema = z.object({
  title: z.string().trim().optional().default(""),
  excerpt: z.string().optional().default(""),
  bodyHtml: z.string().optional().default(""),
  quotations: z.string().optional().default(""),
  references: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
  canonicalUrl: z.string().optional().default(""),
  ogImageUrl: z.string().optional().default(""),
});

const createContentSchema = z.object({
  type: z.nativeEnum(ContentType),
  slug: z.string().trim().optional(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  featured: z.boolean().optional().default(false),
  featuredHome: z.boolean().optional().default(false),
  readTimeMinutes: z.number().int().min(1).max(120).optional().default(4),
  authorName: z.string().trim().optional().default("Hana Tesfaye Debele (LLB, LLM)"),
  categoryId: z.string().nullable().optional(),
  featuredImageId: z.string().nullable().optional(),
  legalTopic: z.string().optional().default(""),
  relatedIds: z.array(z.string()).optional().default([]),
  tagIds: z.array(z.string()).optional().default([]),
  publishedAt: z.string().nullable().optional(),
  scheduledAt: z.string().nullable().optional(),
  en: translationSchema,
  am: amTranslationSchema.optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as ContentType | null;
  const status = searchParams.get("status") as PublishStatus | null;
  const q = searchParams.get("q")?.trim() || "";

  const items = await prisma.contentItem.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { slug: { contains: q } },
              { translations: { some: { title: { contains: q } } } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      category: true,
      featuredImage: true,
      translations: true,
      tags: { include: { tag: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = createContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid content payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.en.title) || `entry-${Date.now()}`;
    const existingSlug = await prisma.contentItem.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const scheduledDate = data.scheduledAt ? new Date(data.scheduledAt) : null;
    const publishedDate =
      data.status === PublishStatus.PUBLISHED
        ? data.publishedAt
          ? new Date(data.publishedAt)
          : new Date()
        : data.publishedAt
          ? new Date(data.publishedAt)
          : null;

    const created = await prisma.contentItem.create({
      data: {
        type: data.type,
        slug: finalSlug,
        status: data.status,
        featured: data.featured,
        featuredHome: data.featuredHome,
        readTimeMinutes: data.readTimeMinutes,
        authorName: data.authorName,
        authorId: auth.user.id,
        categoryId: data.categoryId || null,
        featuredImageId: data.featuredImageId || null,
        legalTopic: data.legalTopic,
        relatedIdsJson: JSON.stringify(data.relatedIds),
        publishedAt: publishedDate,
        scheduledAt: scheduledDate,
        translations: {
          create: [
            {
              locale: "en",
              title: data.en.title,
              excerpt: data.en.excerpt,
              bodyHtml: sanitizeHtml(data.en.bodyHtml),
              quotations: data.en.quotations,
              references: data.en.references,
              seoTitle: data.en.seoTitle || data.en.title,
              seoDescription: data.en.seoDescription || data.en.excerpt,
              canonicalUrl: data.en.canonicalUrl,
              ogImageUrl: data.en.ogImageUrl,
            },
            {
              locale: "am",
              title: data.am?.title || data.en.title,
              excerpt: data.am?.excerpt || "",
              bodyHtml: sanitizeHtml(data.am?.bodyHtml || ""),
              quotations: data.am?.quotations || "",
              references: data.am?.references || "",
              seoTitle: data.am?.seoTitle || data.am?.title || "",
              seoDescription: data.am?.seoDescription || data.am?.excerpt || "",
              canonicalUrl: data.am?.canonicalUrl || "",
              ogImageUrl: data.am?.ogImageUrl || "",
            },
          ],
        },
        tags: {
          create: data.tagIds.map((tagId) => ({ tagId })),
        },
      },
      include: { translations: true },
    });

    await prisma.contentRevision.create({
      data: {
        contentId: created.id,
        editorId: auth.user.id,
        snapshotJson: JSON.stringify(created),
        note: `Created (${created.status})`,
      },
    });

    await logAuditEvent({
      userId: auth.user.id,
      action: `CONTENT_CREATE_${created.status}`,
      entityType: created.type,
      entityId: created.id,
      details: `${created.type}: ${data.en.title}`,
    });

    if (created.status === PublishStatus.PUBLISHED) {
      revalidatePublicSite();
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create content." }, { status: 500 });
  }
}
