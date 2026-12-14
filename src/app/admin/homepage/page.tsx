import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageEditorClient } from "@/components/admin/PageEditorClient";

export default async function AdminHomepageManager() {
  const user = await requireAdminPage();
  const pages = await prisma.websitePage.findMany({
    where: { slug: "home" },
    include: { translations: true },
  });

  return (
    <AdminShell user={user}>
      <PageEditorClient
        pages={pages}
        initialSlug="home"
        heading="Homepage Management"
        subtitle="Manage hero headlines, philosophy, values, and section introductions in English and Amharic."
      />
    </AdminShell>
  );
}
