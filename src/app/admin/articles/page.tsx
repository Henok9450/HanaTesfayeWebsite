import { ContentType } from "@prisma/client";
import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { getAdminContentRows } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManager } from "@/components/admin/ContentManager";

export default async function ArticlesAdminPage() {
  const user = await requireAdminPage();
  const items = await getAdminContentRows(ContentType.ARTICLE);

  return (
    <AdminShell user={user}>
      <ContentManager
        initialItems={items}
        fixedType="ARTICLE"
        title="General Articles"
        subtitle="Long-form legal articles, reading time, and bilingual publications."
        createHref="/admin/articles/new"
        createLabel="New Article"
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
