import { revalidatePath } from "next/cache";
import { PublishStatus } from "@prisma/client";
import { prisma } from "./db";

/**
 * Promotes any scheduled content whose scheduledAt <= now to PUBLISHED.
 * Safe to call from server reads and /api/cron/publish.
 */
export async function promoteScheduledContent(): Promise<number> {
  const now = new Date();
  const due = await prisma.contentItem.findMany({
    where: {
      status: PublishStatus.SCHEDULED,
      scheduledAt: { lte: now },
    },
    select: { id: true, scheduledAt: true },
  });

  if (due.length === 0) return 0;

  for (const item of due) {
    await prisma.contentItem.update({
      where: { id: item.id },
      data: {
        status: PublishStatus.PUBLISHED,
        publishedAt: item.scheduledAt ?? now,
      },
    });
  }

  return due.length;
}

export function revalidatePublicSite() {
  const paths = [
    "/en",
    "/am",
    "/en/about",
    "/am/about",
    "/en/practice-areas",
    "/am/practice-areas",
    "/en/approach",
    "/am/approach",
    "/en/insights",
    "/am/insights",
    "/en/perspectives",
    "/am/perspectives",
    "/en/practical-notes",
    "/am/practical-notes",
    "/en/articles",
    "/am/articles",
    "/en/selected-experience",
    "/am/selected-experience",
    "/en/faq",
    "/am/faq",
    "/en/contact",
    "/am/contact",
    "/sitemap.xml",
  ];
  for (const p of paths) {
    revalidatePath(p);
  }
}
