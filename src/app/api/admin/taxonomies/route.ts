import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { slugify, verifySameOrigin } from "@/lib/sanitize";

const createSchema = z.object({
  kind: z.enum(["category", "tag"]),
  nameEn: z.string().trim().min(1),
  nameAm: z.string().trim().optional().default(""),
  slug: z.string().trim().optional(),
  scope: z.string().optional().default("ALL"),
});

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: { nameEn: "asc" } }),
    prisma.tag.findMany({ orderBy: { nameEn: "asc" } }),
  ]);

  return NextResponse.json({ categories, tags });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid taxonomy input." }, { status: 400 });
  }

  const d = parsed.data;
  const finalSlug = slugify(d.slug || d.nameEn) || `item-${Date.now()}`;

  if (d.kind === "category") {
    const category = await prisma.category.create({
      data: {
        slug: finalSlug,
        nameEn: d.nameEn,
        nameAm: d.nameAm || d.nameEn,
        scope: d.scope,
      },
    });
    await logAuditEvent({
      userId: auth.user.id,
      action: "CATEGORY_CREATE",
      entityType: "Category",
      entityId: category.id,
      details: category.nameEn,
    });
    return NextResponse.json({ category }, { status: 201 });
  }

  const tag = await prisma.tag.create({
    data: {
      slug: finalSlug,
      nameEn: d.nameEn,
      nameAm: d.nameAm || d.nameEn,
    },
  });
  await logAuditEvent({
    userId: auth.user.id,
    action: "TAG_CREATE",
    entityType: "Tag",
    entityId: tag.id,
    details: tag.nameEn,
  });
  return NextResponse.json({ tag }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!kind || !id) {
    return NextResponse.json({ error: "Missing kind or id" }, { status: 400 });
  }

  if (kind === "category") {
    await prisma.category.delete({ where: { id } });
  } else {
    await prisma.tag.delete({ where: { id } });
  }

  await logAuditEvent({
    userId: auth.user.id,
    action: "TAXONOMY_DELETE",
    entityType: kind,
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
