import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const pages = await prisma.websitePage.findMany({
    orderBy: { title: "asc" },
    include: { translations: true },
  });
  return NextResponse.json({ pages });
}
