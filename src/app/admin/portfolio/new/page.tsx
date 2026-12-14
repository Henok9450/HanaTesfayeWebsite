import { requireAdminPage } from "@/lib/auth";
import { getEditorLookups } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { PortfolioEditor } from "@/components/admin/PortfolioEditor";

export default async function NewPortfolioPage() {
  const user = await requireAdminPage();
  const lookups = await getEditorLookups();

  return (
    <AdminShell user={user}>
      <PortfolioEditor
        mode="create"
        categories={lookups.categories}
        mediaAssets={lookups.mediaAssets}
      />
    </AdminShell>
  );
}
