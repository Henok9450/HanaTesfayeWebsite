import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageEditorClient } from "@/components/admin/PageEditorClient";

export default async function AdminNavigationManager() {
  const user = await requireAdminPage();
  const pages = await prisma.websitePage.findMany({
    where: { slug: { in: ["navigation", "footer"] } },
    orderBy: { title: "asc" },
    include: { translations: true },
  });

  return (
    <AdminShell user={user}>
      <PageEditorClient
        pages={pages}
        initialSlug="navigation"
        heading="Navigation & Footer"
        subtitle="Manage top navigation labels and footer copy across English and Amharic."
      />
    </AdminShell>
  );
}
