import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PortfolioManager } from "@/components/admin/PortfolioManager";

export default async function PortfolioAdminPage() {
  const user = await requireAdminPage();
  const rows = await prisma.portfolioEntry.findMany({
    orderBy: { updatedAt: "desc" },
    include: { translations: { select: { locale: true, title: true } } },
  });

  return (
    <AdminShell user={user}>
      <PortfolioManager
        initialItems={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          status: r.status,
          visibility: r.visibility,
          isAnonymized: r.isAnonymized,
          yearOrDate: r.yearOrDate,
          industry: r.industry,
          updatedAt: r.updatedAt.toISOString(),
          translations: r.translations,
        }))}
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
