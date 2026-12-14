import { requireAdminPage } from "@/lib/auth";
import { getEditorLookups } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentEditor } from "@/components/admin/ContentEditor";

export default async function NewPracticalNotePage() {
  const user = await requireAdminPage();
  const lookups = await getEditorLookups();

  return (
    <AdminShell user={user}>
      <ContentEditor
        mode="create"
        initialType="PRACTICAL_NOTE"
        categories={lookups.categories}
        tags={lookups.tags}
        mediaAssets={lookups.mediaAssets}
        backHref="/admin/practical-notes"
      />
    </AdminShell>
  );
}
