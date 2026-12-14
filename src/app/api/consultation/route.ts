import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const consultationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/),
  preferredLanguage: z.string().trim().min(1).max(40),
  serviceCategory: z.string().trim().min(1).max(80),
  preferredDate: z.string().trim().min(1).max(30),
  enquiry: z.string().trim().max(600).optional().default(""),
  website: z.string().max(0).optional().default(""),
  formStartedAt: z.number().optional(),
});

// Simple in-memory rate limiter per IP (for single-instance protection; pair with Upstash/WAF in production)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = consultationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid consultation request fields." },
        { status: 400 }
      );
    }

    const { website, formStartedAt, ...cleanData } = parsed.data;

    // Honeypot check
    if (website && website.length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // Minimum human completion time check (1.5 seconds)
    if (formStartedAt && Date.now() - formStartedAt < 1500) {
      return NextResponse.json(
        { error: "Submission rejected. Please try again." },
        { status: 400 }
      );
    }

    // Persist consultation request in database for Admin Consultation Management
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
    await prisma.consultationRequest.create({
      data: {
        fullName: cleanData.fullName,
        phone: cleanData.phone,
        preferredLanguage: cleanData.preferredLanguage,
        serviceCategory: cleanData.serviceCategory,
        preferredDate: cleanData.preferredDate,
        enquiry: cleanData.enquiry || "",
        ipHash,
      },
    });

    // Optional server-side email notification via Resend when configured
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.CONSULTATION_NOTIFICATION_EMAIL;

    if (resendKey && notifyEmail) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Consultation Desk <onboarding@resend.dev>",
          to: [notifyEmail],
          subject: `New Consultation Request: ${cleanData.serviceCategory} (${cleanData.preferredLanguage})`,
          text: [
            `Full Name: ${cleanData.fullName}`,
            `Phone / WhatsApp: ${cleanData.phone}`,
            `Preferred Language: ${cleanData.preferredLanguage}`,
            `Service Category: ${cleanData.serviceCategory}`,
            `Preferred Date: ${cleanData.preferredDate}`,
            `Brief Enquiry: ${cleanData.enquiry || "(None provided)"}`,
            "",
            "Note: Appointment is NOT automatically confirmed. Please follow up directly.",
          ].join("\n"),
        }),
      });
    } else {
      console.info("[Consultation Request Logged]", {
        serviceCategory: cleanData.serviceCategory,
        preferredLanguage: cleanData.preferredLanguage,
        preferredDate: cleanData.preferredDate,
        receivedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        confirmed: false,
        message: "Consultation request received for review.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process consultation request." },
      { status: 500 }
    );
  }
}
