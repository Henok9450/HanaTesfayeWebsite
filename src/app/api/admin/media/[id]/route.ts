import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canDeleteContent, requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";

const ALLOWED_MIMES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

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
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file || !ALLOWED_MIMES[file.type] || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Invalid replacement image." }, { status: 400 });
    }
    const ext = ALLOWED_MIMES[file.type];
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, safeName), Buffer.from(await file.arrayBuffer()));

    const updated = await prisma.mediaAsset.update({
      where: { id },
      data: {
        filename: file.name || safeName,
        url: `/uploads/${safeName}`,
        mimeType: file.type,
        sizeBytes: file.size,
      },
    });
    await logAuditEvent({
      userId: auth.user.id,
      action: "MEDIA_REPLACE",
      entityType: "MediaAsset",
      entityId: id,
      details: updated.url,
    });
    return NextResponse.json({ asset: updated });
  }

  const body = (await request.json()) as {
    category?: string;
    altTextEn?: string;
    altTextAm?: string;
    description?: string;
  };

  const updated = await prisma.mediaAsset.update({
    where: { id },
    data: {
      category: body.category ?? existing.category,
      altTextEn: body.altTextEn ?? existing.altTextEn,
      altTextAm: body.altTextAm ?? existing.altTextAm,
      description: body.description ?? existing.description,
    },
  });

  return NextResponse.json({ asset: updated });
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
  await prisma.mediaAsset.delete({ where: { id } });
  await logAuditEvent({
    userId: auth.user.id,
    action: "MEDIA_DELETE",
    entityType: "MediaAsset",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
