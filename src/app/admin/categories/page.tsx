import { canManageSettings, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";

export default async function CategoriesAdminPage() {
  const user = await requireAdminPage();
  const categories = await prisma.category.findMany({ orderBy: { nameEn: "asc" } });

  return (
    <AdminShell user={user}>
      <TaxonomyManager
        kind="category"
        title="Categories"
        subtitle="Organize Perspectives, Practical Notes, Articles, and Selected Experience."
        initialItems={categories}
        canDelete={canManageSettings(user.role)}
      />
    </AdminShell>
  );
}
