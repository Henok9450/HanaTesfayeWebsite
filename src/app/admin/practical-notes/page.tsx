import { ContentType } from "@prisma/client";
import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { getAdminContentRows } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManager } from "@/components/admin/ContentManager";

export default async function PracticalNotesAdminPage() {
  const user = await requireAdminPage();
  const items = await getAdminContentRows(ContentType.PRACTICAL_NOTE);

  return (
    <AdminShell user={user}>
      <ContentManager
        initialItems={items}
        fixedType="PRACTICAL_NOTE"
        title="Practical Notes"
        subtitle="Actionable legal guidance organized by legal topic, legislation, and references."
        createHref="/admin/practical-notes/new"
        createLabel="New Practical Note"
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
