import { requireAdminPage } from "@/lib/auth";
import { getEditorLookups } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentEditor } from "@/components/admin/ContentEditor";

export default async function NewPerspectivePage() {
  const user = await requireAdminPage();
  const lookups = await getEditorLookups();

  return (
    <AdminShell user={user}>
      <ContentEditor
        mode="create"
        initialType="PERSPECTIVE"
        categories={lookups.categories}
        tags={lookups.tags}
        mediaAssets={lookups.mediaAssets}
        backHref="/admin/perspectives"
      />
    </AdminShell>
  );
}
