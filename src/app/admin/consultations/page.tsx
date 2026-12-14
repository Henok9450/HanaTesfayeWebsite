import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConsultationManagerClient } from "@/components/admin/ConsultationManagerClient";

export default async function AdminConsultationsPage() {
  const user = await requireAdminPage();
  const items = await prisma.consultationRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell user={user}>
      <ConsultationManagerClient
        initialItems={items.map((i) => ({
          ...i,
          createdAt: i.createdAt.toISOString(),
        }))}
        title="Consultations"
        subtitle="Review incoming consultation requests, update appointment statuses, and record private internal notes."
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
