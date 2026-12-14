import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "./db";

export const SESSION_COOKIE_NAME = "ht_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const LOGIN_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_FAILED_ATTEMPTS = 7;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashToken(token: string): string {
  const secret = process.env.AUTH_SECRET || "dev-fallback-secret";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export async function isLoginRateLimited(ipAddress: string, email: string): Promise<boolean> {
  const since = new Date(Date.now() - LOGIN_WINDOW_MS);
  const recentFailures = await prisma.loginAttempt.count({
    where: {
      success: false,
      createdAt: { gte: since },
      OR: [{ ipAddress }, { email: email.toLowerCase() }],
    },
  });
  return recentFailures >= MAX_FAILED_ATTEMPTS;
}

export async function recordLoginAttempt(
  ipAddress: string,
  email: string,
  success: boolean
): Promise<void> {
  await prisma.loginAttempt.create({
    data: {
      ipAddress,
      email: email.toLowerCase(),
      success,
    },
  });
}

export async function createAdminSession(userId: string) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const h = await headers();
  const ipAddress = await getClientIp();
  const userAgent = h.get("user-agent") || "";

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress,
      userAgent: userAgent.slice(0, 250),
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.isActive) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => null);
    }
    return null;
  }

  return session.user;
}

export async function requireAdminPage(allowedRoles?: Role[]): Promise<AdminUser> {
  const user = await getCurrentAdmin();
  if (!user) {
    redirect("/admin/login");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect("/admin");
  }
  return user;
}

export async function requireAdminApi(
  allowedRoles?: Role[]
): Promise<{ user: AdminUser } | { error: string; status: number }> {
  const user = await getCurrentAdmin();
  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: "Forbidden: insufficient role permissions", status: 403 };
  }
  return { user };
}

export function canManageUsers(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canManageSettings(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canDeleteContent(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}
