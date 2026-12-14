import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

const patchSchema = z.object({
  locale: z.enum(["en", "am"]),
  mode: z.enum(["draft", "publish"]),
  contentJson: z.string().min(2),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { slug } = await context.params;
  const page = await prisma.websitePage.findUnique({ where: { slug } });
  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid page update." }, { status: 400 });
  }

  // Validate JSON parses cleanly
  try {
    JSON.parse(parsed.data.contentJson);
  } catch {
    return NextResponse.json({ error: "Content must be valid JSON." }, { status: 400 });
  }

  const { locale, mode, contentJson, seoTitle, seoDescription } = parsed.data;

  const updated = await prisma.websitePageTranslation.upsert({
    where: { pageId_locale: { pageId: page.id, locale } },
    update:
      mode === "publish"
        ? {
            contentJson,
            draftJson: null,
            seoTitle,
            seoDescription,
          }
        : {
            draftJson: contentJson,
            seoTitle,
            seoDescription,
          },
    create: {
      pageId: page.id,
      locale,
      contentJson,
      draftJson: mode === "draft" ? contentJson : null,
      seoTitle,
      seoDescription,
    },
  });

  await logAuditEvent({
    userId: auth.user.id,
    action: `PAGE_${mode.toUpperCase()}`,
    entityType: "WebsitePage",
    entityId: page.slug,
    details: `Updated ${page.slug} (${locale})`,
  });

  if (mode === "publish") {
    revalidatePublicSite();
  }

  return NextResponse.json({ translation: updated });
}
