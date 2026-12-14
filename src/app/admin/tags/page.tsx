import { canManageSettings, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";

export default async function TagsAdminPage() {
  const user = await requireAdminPage();
  const tags = await prisma.tag.findMany({ orderBy: { nameEn: "asc" } });

  return (
    <AdminShell user={user}>
      <TaxonomyManager
        kind="tag"
        title="Tags"
        subtitle="Cross-link legal topics across English and Amharic publications."
        initialItems={tags}
        canDelete={canManageSettings(user.role)}
      />
    </AdminShell>
  );
}
