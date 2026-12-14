import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";

const ALLOWED_MIMES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ assets });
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
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const category = String(formData.get("category") || "General");
    const altTextEn = String(formData.get("altTextEn") || "");
    const altTextAm = String(formData.get("altTextAm") || "");
    const description = String(formData.get("description") || "");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const ext = ALLOWED_MIMES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Allowed: JPG, PNG, WebP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 5MB maximum size." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, safeName), buffer);

    const asset = await prisma.mediaAsset.create({
      data: {
        filename: file.name || safeName,
        url: `/uploads/${safeName}`,
        mimeType: file.type,
        sizeBytes: file.size,
        category,
        altTextEn,
        altTextAm,
        description,
      },
    });

    await logAuditEvent({
      userId: auth.user.id,
      action: "MEDIA_UPLOAD",
      entityType: "MediaAsset",
      entityId: asset.id,
      details: `${asset.filename} (${asset.sizeBytes} bytes)`,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to upload media." }, { status: 500 });
  }
}
