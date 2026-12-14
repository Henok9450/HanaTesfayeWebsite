import { NextResponse } from "next/server";
import { promoteScheduledContent, revalidatePublicSite } from "@/lib/cms";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const promoted = await promoteScheduledContent();
  if (promoted > 0) {
    revalidatePublicSite();
  }

  return NextResponse.json({ ok: true, promoted });
}
