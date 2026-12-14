import { prisma } from "./db";
import { getClientIp } from "./auth";

export async function logAuditEvent({
  userId,
  action,
  entityType,
  entityId = "",
  details = "",
}: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}) {
  try {
    const ipAddress = await getClientIp();
    await prisma.auditLog.create({
      data: {
        userId: userId ?? null,
        action,
        entityType,
        entityId,
        details: details.slice(0, 1000),
        ipAddress,
      },
    });
  } catch (err) {
    console.error("[AuditLog Error]", err);
  }
}
