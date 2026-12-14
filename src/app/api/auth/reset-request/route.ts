import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/sanitize";

const schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

      await prisma.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      });

      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
        /\/+$/,
        ""
      );
      const resetLink = `${siteUrl}/admin/reset-password?token=${rawToken}`;

      const resendKey = process.env.RESEND_API_KEY;
      if (resendKey) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Admin Security <onboarding@resend.dev>",
            to: [user.email],
            subject: "Password Reset Request — Hana Tesfaye CMS",
            text: `Reset your password using this link (valid for 30 minutes):\n${resetLink}`,
          }),
        });
      } else {
        console.info("[Password Reset Link - Dev Mode]", { email: user.email, resetLink });
      }

      await logAuditEvent({
        userId: user.id,
        action: "PASSWORD_RESET_REQUEST",
        entityType: "User",
        entityId: user.id,
        details: "Password reset requested",
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an active account exists for that email, a password reset link has been issued.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to process reset request." }, { status: 500 });
  }
}
