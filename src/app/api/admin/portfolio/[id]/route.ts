import { NextResponse } from "next/server";
import { z } from "zod";
import { PublishStatus, Visibility } from "@prisma/client";
import { prisma } from "@/lib/db";
import { canDeleteContent, requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { sanitizeHtml, slugify, verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

const transSchema = z.object({
  title: z.string().trim().min(1),
  summary: z.string().optional().default(""),
  description: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

const amTransPatchSchema = z.object({
  title: z.string().trim().optional().default(""),
  summary: z.string().optional().default(""),
  description: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

const patchSchema = z.object({
  slug: z.string().trim().optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  visibility: z.nativeEnum(Visibility).optional(),
  isAnonymized: z.boolean().optional(),
  confidentialityConfirmed: z.boolean().optional(),
  featured: z.boolean().optional(),
  yearOrDate: z.string().optional(),
  industry: z.string().optional(),
  servicesInvolved: z.string().optional(),
  clientName: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  featuredImageId: z.string().nullable().optional(),
  galleryUrls: z.array(z.string()).optional(),
  en: transSchema.optional(),
  am: amTransPatchSchema.optional(),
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
  const item = await prisma.portfolioEntry.findUnique({
    where: { id },
    include: { category: true, featuredImage: true, translations: true },
  });

  if (!item) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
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
  const existing = await prisma.portfolioEntry.findUnique({
    where: { id },
    include: { translations: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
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

    const d = parsed.data;
    const nextStatus = d.status ?? existing.status;
    const nextVisibility = d.visibility ?? existing.visibility;
    const nextConfirmed =
      d.confidentialityConfirmed !== undefined
        ? d.confidentialityConfirmed
        : existing.confidentialityConfirmed;

    if (
      nextStatus === PublishStatus.PUBLISHED &&
      nextVisibility === Visibility.PUBLIC &&
      !nextConfirmed
    ) {
      return NextResponse.json(
        {
          error:
            "Confidentiality confirmation is required before publishing Selected Experience publicly.",
        },
        { status: 400 }
      );
    }

    if (d.en) {
      await prisma.portfolioTranslation.upsert({
        where: { portfolioId_locale: { portfolioId: id, locale: "en" } },
        update: {
          title: d.en.title,
          summary: d.en.summary,
          description: sanitizeHtml(d.en.description),
          seoTitle: d.en.seoTitle,
          seoDescription: d.en.seoDescription,
        },
        create: {
          portfolioId: id,
          locale: "en",
          title: d.en.title,
          summary: d.en.summary,
          description: sanitizeHtml(d.en.description),
          seoTitle: d.en.seoTitle,
          seoDescription: d.en.seoDescription,
        },
      });
    }

    if (d.am) {
      const prevAm = existing.translations.find((t) => t.locale === "am");
      await prisma.portfolioTranslation.upsert({
        where: { portfolioId_locale: { portfolioId: id, locale: "am" } },
        update: {
          title: d.am.title ?? prevAm?.title ?? "",
          summary: d.am.summary ?? prevAm?.summary ?? "",
          description: sanitizeHtml(d.am.description ?? prevAm?.description ?? ""),
          seoTitle: d.am.seoTitle ?? prevAm?.seoTitle ?? "",
          seoDescription: d.am.seoDescription ?? prevAm?.seoDescription ?? "",
        },
        create: {
          portfolioId: id,
          locale: "am",
          title: d.am.title || existing.slug,
          summary: d.am.summary || "",
          description: sanitizeHtml(d.am.description || ""),
          seoTitle: d.am.seoTitle || "",
          seoDescription: d.am.seoDescription || "",
        },
      });
    }

    const updated = await prisma.portfolioEntry.update({
      where: { id },
      data: {
        slug: d.slug ? slugify(d.slug) : existing.slug,
        status: nextStatus,
        visibility: nextVisibility,
        isAnonymized: d.isAnonymized ?? existing.isAnonymized,
        confidentialityConfirmed: nextConfirmed,
        featured: d.featured ?? existing.featured,
        yearOrDate: d.yearOrDate ?? existing.yearOrDate,
        industry: d.industry ?? existing.industry,
        servicesInvolved: d.servicesInvolved ?? existing.servicesInvolved,
        clientName: d.clientName ?? existing.clientName,
        categoryId: d.categoryId !== undefined ? d.categoryId : existing.categoryId,
        featuredImageId:
          d.featuredImageId !== undefined
            ? d.featuredImageId
            : existing.featuredImageId,
        galleryJson: d.galleryUrls ? JSON.stringify(d.galleryUrls) : existing.galleryJson,
        publishedAt:
          nextStatus === PublishStatus.PUBLISHED && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
      },
      include: { translations: true },
    });

    await logAuditEvent({
      userId: auth.user.id,
      action: `PORTFOLIO_UPDATE_${updated.status}`,
      entityType: "PortfolioEntry",
      entityId: id,
      details: `${updated.slug} (visibility=${updated.visibility})`,
    });

    revalidatePublicSite();
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update entry." }, { status: 500 });
  }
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
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.portfolioEntry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  await prisma.portfolioEntry.delete({ where: { id } });
  await logAuditEvent({
    userId: auth.user.id,
    action: "PORTFOLIO_DELETE",
    entityType: "PortfolioEntry",
    entityId: id,
    details: existing.slug,
  });

  revalidatePublicSite();
  return NextResponse.json({ ok: true });
}
