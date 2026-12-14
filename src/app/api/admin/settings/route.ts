import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";
import { revalidatePublicSite } from "@/lib/cms";

export async function GET() {
  const auth = await requireAdminApi([Role.SUPER_ADMIN, Role.ADMIN]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rows = await prisma.siteSetting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const auth = await requireAdminApi([Role.SUPER_ADMIN, Role.ADMIN]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { settings?: Record<string, string> };
  if (!body.settings || typeof body.settings !== "object") {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  for (const [key, value] of Object.entries(body.settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }

  await logAuditEvent({
    userId: auth.user.id,
    action: "SETTINGS_UPDATE",
    entityType: "SiteSetting",
    details: Object.keys(body.settings).join(", "),
  });

  revalidatePublicSite();
  return NextResponse.json({ ok: true });
}
