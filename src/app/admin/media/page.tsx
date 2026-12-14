import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaLibraryClient } from "@/components/admin/MediaLibraryClient";

export default async function AdminMediaPage() {
  const user = await requireAdminPage();
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell user={user}>
      <MediaLibraryClient
        initialAssets={assets}
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
