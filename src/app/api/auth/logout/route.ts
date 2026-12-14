import { NextResponse } from "next/server";
import { destroyAdminSession, getCurrentAdmin } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const user = await getCurrentAdmin();
  if (user) {
    await logAuditEvent({
      userId: user.id,
      action: "LOGOUT",
      entityType: "User",
      entityId: user.id,
      details: "Signed out",
    });
  }

  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
