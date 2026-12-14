import { NextResponse } from "next/server";
import { z } from "zod";
import { PublishStatus, Visibility } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { sanitizeHtml, slugify, verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

const portfolioTransSchema = z.object({
  title: z.string().trim().min(1),
  summary: z.string().optional().default(""),
  description: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

const amPortfolioTransSchema = z.object({
  title: z.string().trim().optional().default(""),
  summary: z.string().optional().default(""),
  description: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

const createPortfolioSchema = z.object({
  slug: z.string().trim().optional(),
  status: z.nativeEnum(PublishStatus).default(PublishStatus.DRAFT),
  visibility: z.nativeEnum(Visibility).default(Visibility.PRIVATE),
  isAnonymized: z.boolean().default(true),
  confidentialityConfirmed: z.boolean().default(false),
  featured: z.boolean().default(false),
  yearOrDate: z.string().optional().default(""),
  industry: z.string().optional().default(""),
  servicesInvolved: z.string().optional().default(""),
  clientName: z.string().optional().default(""),
  categoryId: z.string().nullable().optional(),
  featuredImageId: z.string().nullable().optional(),
  galleryUrls: z.array(z.string()).optional().default([]),
  en: portfolioTransSchema,
  am: amPortfolioTransSchema.optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const items = await prisma.portfolioEntry.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      category: true,
      featuredImage: true,
      translations: true,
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
    const parsed = createPortfolioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid portfolio payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // Confidentiality Gate: cannot publish publicly without explicit confirmation
    if (
      d.status === PublishStatus.PUBLISHED &&
      d.visibility === Visibility.PUBLIC &&
      !d.confidentialityConfirmed
    ) {
      return NextResponse.json(
        {
          error:
            "Confidentiality confirmation is required before publishing Selected Experience publicly.",
        },
        { status: 400 }
      );
    }

    const baseSlug = slugify(d.slug || d.en.title) || `experience-${Date.now()}`;
    const exists = await prisma.portfolioEntry.findUnique({ where: { slug: baseSlug } });
    const finalSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.portfolioEntry.create({
      data: {
        slug: finalSlug,
        status: d.status,
        visibility: d.visibility,
        isAnonymized: d.isAnonymized,
        confidentialityConfirmed: d.confidentialityConfirmed,
        featured: d.featured,
        yearOrDate: d.yearOrDate,
        industry: d.industry,
        servicesInvolved: d.servicesInvolved,
        clientName: d.clientName,
        categoryId: d.categoryId || null,
        featuredImageId: d.featuredImageId || null,
        galleryJson: JSON.stringify(d.galleryUrls),
        publishedAt: d.status === PublishStatus.PUBLISHED ? new Date() : null,
        translations: {
          create: [
            {
              locale: "en",
              title: d.en.title,
              summary: d.en.summary,
              description: sanitizeHtml(d.en.description),
              seoTitle: d.en.seoTitle || d.en.title,
              seoDescription: d.en.seoDescription || d.en.summary,
            },
            {
              locale: "am",
              title: d.am?.title || d.en.title,
              summary: d.am?.summary || "",
              description: sanitizeHtml(d.am?.description || ""),
              seoTitle: d.am?.seoTitle || "",
              seoDescription: d.am?.seoDescription || "",
            },
          ],
        },
      },
      include: { translations: true },
    });

    await logAuditEvent({
      userId: auth.user.id,
      action: `PORTFOLIO_CREATE_${created.status}`,
      entityType: "PortfolioEntry",
      entityId: created.id,
      details: `${created.slug} (visibility=${created.visibility}, anonymized=${created.isAnonymized})`,
    });

    if (created.status === PublishStatus.PUBLISHED && created.visibility === Visibility.PUBLIC) {
      revalidatePublicSite();
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create portfolio entry." }, { status: 500 });
  }
}
