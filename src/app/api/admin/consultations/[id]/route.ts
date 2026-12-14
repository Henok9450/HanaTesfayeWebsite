import { NextResponse } from "next/server";
import { z } from "zod";
import { ConsultationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { canDeleteContent, requireAdminApi } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";

const patchSchema = z.object({
  status: z.nativeEnum(ConsultationStatus).optional(),
  internalNotes: z.string().max(4000).optional(),
});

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
  const existing = await prisma.consultationRequest.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Consultation not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const updated = await prisma.consultationRequest.update({
    where: { id },
    data: {
      status: parsed.data.status ?? existing.status,
      internalNotes: parsed.data.internalNotes ?? existing.internalNotes,
    },
  });

  await logAuditEvent({
    userId: auth.user.id,
    action: "CONSULTATION_UPDATE",
    entityType: "ConsultationRequest",
    entityId: id,
    details: `Status=${updated.status}`,
  });

  return NextResponse.json({ item: updated });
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
  await prisma.consultationRequest.delete({ where: { id } });

  await logAuditEvent({
    userId: auth.user.id,
    action: "CONSULTATION_DELETE",
    entityType: "ConsultationRequest",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
