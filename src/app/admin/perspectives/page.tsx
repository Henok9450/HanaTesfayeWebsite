import { ContentType } from "@prisma/client";
import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { getAdminContentRows } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManager } from "@/components/admin/ContentManager";

export default async function PerspectivesAdminPage() {
  const user = await requireAdminPage();
  const items = await getAdminContentRows(ContentType.PERSPECTIVE);

  return (
    <AdminShell user={user}>
      <ContentManager
        initialItems={items}
        fixedType="PERSPECTIVE"
        title="Perspectives"
        subtitle="Editorial legal commentary, quotations, and analytical perspectives."
        createHref="/admin/perspectives/new"
        createLabel="New Perspective"
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
