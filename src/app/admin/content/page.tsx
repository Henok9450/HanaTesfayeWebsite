import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { getAdminContentRows } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManager } from "@/components/admin/ContentManager";

export default async function AllContentPage() {
  const user = await requireAdminPage();
  const items = await getAdminContentRows();

  return (
    <AdminShell user={user}>
      <ContentManager
        initialItems={items}
        title="All Content"
        subtitle="Manage Perspectives, Practical Notes, and General Articles across English and Amharic."
        createHref="/admin/perspectives/new"
        createLabel="New Perspective"
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
