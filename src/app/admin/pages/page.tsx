import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageEditorClient } from "@/components/admin/PageEditorClient";

export default async function AdminPagesManager() {
  const user = await requireAdminPage();
  const pages = await prisma.websitePage.findMany({
    orderBy: { title: "asc" },
    include: { translations: true },
  });

  return (
    <AdminShell user={user}>
      <PageEditorClient
        pages={pages}
        heading="Website Pages"
        subtitle="Edit English and Amharic content for all public pages, preview drafts, and publish."
      />
    </AdminShell>
  );
}
