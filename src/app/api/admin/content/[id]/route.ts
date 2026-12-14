import { NextResponse } from "next/server";
import { z } from "zod";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { canDeleteContent, requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { sanitizeHtml, slugify, verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

const translationPatchSchema = z.object({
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

const amPatchSchema = z.object({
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

const patchSchema = z.object({
  slug: z.string().trim().optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  featured: z.boolean().optional(),
  featuredHome: z.boolean().optional(),
  readTimeMinutes: z.number().int().min(1).max(120).optional(),
  authorName: z.string().trim().optional(),
  categoryId: z.string().nullable().optional(),
  featuredImageId: z.string().nullable().optional(),
  legalTopic: z.string().optional(),
  relatedIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
  publishedAt: z.string().nullable().optional(),
  scheduledAt: z.string().nullable().optional(),
  restoreRevisionId: z.string().optional(),
  en: translationPatchSchema.optional(),
  am: amPatchSchema.optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const item = await prisma.contentItem.findUnique({
    where: { id },
    include: {
      category: true,
      featuredImage: true,
      translations: true,
      tags: { include: { tag: true } },
      revisions: {
        orderBy: { createdAt: "desc" },
        take: 15,
        include: { editor: { select: { name: true, email: true } } },
      },
    },
  });

  if (!item) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  return NextResponse.json({ item });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.contentItem.findUnique({
    where: { id },
    include: { translations: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Version restore flow
    if (data.restoreRevisionId) {
      const rev = await prisma.contentRevision.findUnique({
        where: { id: data.restoreRevisionId },
      });
      if (!rev || rev.contentId !== id) {
        return NextResponse.json({ error: "Revision not found" }, { status: 404 });
      }
      const snap = JSON.parse(rev.snapshotJson) as {
        status?: PublishStatus;
        featured?: boolean;
        featuredHome?: boolean;
        legalTopic?: string;
        translations?: {
          locale: string;
          title: string;
          excerpt: string;
          bodyHtml: string;
          quotations: string;
          references: string;
          seoTitle: string;
          seoDescription: string;
        }[];
      };

      for (const tr of snap.translations || []) {
        await prisma.contentTranslation.upsert({
          where: { contentId_locale: { contentId: id, locale: tr.locale } },
          update: {
            title: tr.title,
            excerpt: tr.excerpt,
            bodyHtml: sanitizeHtml(tr.bodyHtml),
            quotations: tr.quotations,
            references: tr.references,
            seoTitle: tr.seoTitle,
            seoDescription: tr.seoDescription,
          },
          create: {
            contentId: id,
            locale: tr.locale,
            title: tr.title,
            excerpt: tr.excerpt,
            bodyHtml: sanitizeHtml(tr.bodyHtml),
            quotations: tr.quotations,
            references: tr.references,
            seoTitle: tr.seoTitle,
            seoDescription: tr.seoDescription,
          },
        });
      }

      const restored = await prisma.contentItem.update({
        where: { id },
        data: {
          featured: snap.featured ?? existing.featured,
          featuredHome: snap.featuredHome ?? existing.featuredHome,
          legalTopic: snap.legalTopic ?? existing.legalTopic,
        },
        include: { translations: true },
      });

      await logAuditEvent({
        userId: auth.user.id,
        action: "CONTENT_RESTORE_REVISION",
        entityType: existing.type,
        entityId: id,
        details: `Restored revision ${rev.id}`,
      });

      revalidatePublicSite();
      return NextResponse.json({ item: restored });
    }

    const nextStatus = data.status ?? existing.status;
    let nextPublishedAt = existing.publishedAt;
    if (nextStatus === PublishStatus.PUBLISHED && !nextPublishedAt) {
      nextPublishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date();
    } else if (data.publishedAt) {
      nextPublishedAt = new Date(data.publishedAt);
    }

    const nextSlug = data.slug ? slugify(data.slug) : existing.slug;

    if (data.tagIds) {
      await prisma.contentTag.deleteMany({ where: { contentId: id } });
      await prisma.contentTag.createMany({
        data: data.tagIds.map((tagId) => ({ contentId: id, tagId })),
      });
    }

    if (data.en) {
      await prisma.contentTranslation.upsert({
        where: { contentId_locale: { contentId: id, locale: "en" } },
        update: {
          title: data.en.title,
          excerpt: data.en.excerpt,
          bodyHtml: sanitizeHtml(data.en.bodyHtml),
          quotations: data.en.quotations,
          references: data.en.references,
          seoTitle: data.en.seoTitle,
          seoDescription: data.en.seoDescription,
          canonicalUrl: data.en.canonicalUrl,
          ogImageUrl: data.en.ogImageUrl,
        },
        create: {
          contentId: id,
          locale: "en",
          title: data.en.title,
          excerpt: data.en.excerpt,
          bodyHtml: sanitizeHtml(data.en.bodyHtml),
          quotations: data.en.quotations,
          references: data.en.references,
          seoTitle: data.en.seoTitle,
          seoDescription: data.en.seoDescription,
          canonicalUrl: data.en.canonicalUrl,
          ogImageUrl: data.en.ogImageUrl,
        },
      });
    }

    if (data.am) {
      const prevAm = existing.translations.find((t) => t.locale === "am");
      await prisma.contentTranslation.upsert({
        where: { contentId_locale: { contentId: id, locale: "am" } },
        update: {
          title: data.am.title ?? prevAm?.title ?? "",
          excerpt: data.am.excerpt ?? prevAm?.excerpt ?? "",
          bodyHtml: sanitizeHtml(data.am.bodyHtml ?? prevAm?.bodyHtml ?? ""),
          quotations: data.am.quotations ?? prevAm?.quotations ?? "",
          references: data.am.references ?? prevAm?.references ?? "",
          seoTitle: data.am.seoTitle ?? prevAm?.seoTitle ?? "",
          seoDescription: data.am.seoDescription ?? prevAm?.seoDescription ?? "",
          canonicalUrl: data.am.canonicalUrl ?? prevAm?.canonicalUrl ?? "",
          ogImageUrl: data.am.ogImageUrl ?? prevAm?.ogImageUrl ?? "",
        },
        create: {
          contentId: id,
          locale: "am",
          title: data.am.title || data.en?.title || existing.slug,
          excerpt: data.am.excerpt || "",
          bodyHtml: sanitizeHtml(data.am.bodyHtml || ""),
          quotations: data.am.quotations || "",
          references: data.am.references || "",
          seoTitle: data.am.seoTitle || "",
          seoDescription: data.am.seoDescription || "",
          canonicalUrl: data.am.canonicalUrl || "",
          ogImageUrl: data.am.ogImageUrl || "",
        },
      });
    }

    const updated = await prisma.contentItem.update({
      where: { id },
      data: {
        slug: nextSlug,
        status: nextStatus,
        featured: data.featured ?? existing.featured,
        featuredHome: data.featuredHome ?? existing.featuredHome,
        readTimeMinutes: data.readTimeMinutes ?? existing.readTimeMinutes,
        authorName: data.authorName ?? existing.authorName,
        categoryId: data.categoryId !== undefined ? data.categoryId : existing.categoryId,
        featuredImageId:
          data.featuredImageId !== undefined
            ? data.featuredImageId
            : existing.featuredImageId,
        legalTopic: data.legalTopic ?? existing.legalTopic,
        relatedIdsJson: data.relatedIds
          ? JSON.stringify(data.relatedIds)
          : existing.relatedIdsJson,
        publishedAt: nextPublishedAt,
        scheduledAt:
          data.scheduledAt !== undefined
            ? data.scheduledAt
              ? new Date(data.scheduledAt)
              : null
            : existing.scheduledAt,
      },
      include: { translations: true },
    });

    await prisma.contentRevision.create({
      data: {
        contentId: id,
        editorId: auth.user.id,
        snapshotJson: JSON.stringify(updated),
        note: `Updated (${updated.status})`,
      },
    });

    await logAuditEvent({
      userId: auth.user.id,
      action: `CONTENT_UPDATE_${updated.status}`,
      entityType: existing.type,
      entityId: id,
      details: `${updated.slug} -> ${updated.status}`,
    });

    revalidatePublicSite();
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update content." }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // Duplicate content
  const { id } = await context.params;
  const source = await prisma.contentItem.findUnique({
    where: { id },
    include: { translations: true, tags: true },
  });

  if (!source) {
    return NextResponse.json({ error: "Source content not found" }, { status: 404 });
  }

  const copySlug = `${source.slug}-copy-${Date.now().toString().slice(-4)}`;
  const duplicated = await prisma.contentItem.create({
    data: {
      type: source.type,
      slug: copySlug,
      status: PublishStatus.DRAFT,
      featured: false,
      featuredHome: false,
      readTimeMinutes: source.readTimeMinutes,
      authorName: source.authorName,
      authorId: auth.user.id,
      categoryId: source.categoryId,
      featuredImageId: source.featuredImageId,
      legalTopic: source.legalTopic,
      relatedIdsJson: source.relatedIdsJson,
      translations: {
        create: source.translations.map((t) => ({
          locale: t.locale,
          title: `${t.title} (Copy)`,
          excerpt: t.excerpt,
          bodyHtml: t.bodyHtml,
          quotations: t.quotations,
          references: t.references,
          seoTitle: t.seoTitle,
          seoDescription: t.seoDescription,
        })),
      },
      tags: {
        create: source.tags.map((t) => ({ tagId: t.tagId })),
      },
    },
  });

  await logAuditEvent({
    userId: auth.user.id,
    action: "CONTENT_DUPLICATE",
    entityType: source.type,
    entityId: duplicated.id,
    details: `Duplicated from ${source.id}`,
  });

  return NextResponse.json({ item: duplicated }, { status: 201 });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!canDeleteContent(auth.user.role)) {
    return NextResponse.json(
      { error: "Only Administrators or Super Admins can delete content." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.contentItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  await prisma.contentItem.delete({ where: { id } });

  await logAuditEvent({
    userId: auth.user.id,
    action: "CONTENT_DELETE",
    entityType: existing.type,
    entityId: id,
    details: `Deleted ${existing.slug}`,
  });

  revalidatePublicSite();
  return NextResponse.json({ ok: true });
}
