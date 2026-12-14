import { canDeleteContent, requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConsultationManagerClient } from "@/components/admin/ConsultationManagerClient";

export default async function AdminEnquiriesPage() {
  const user = await requireAdminPage();
  const items = await prisma.consultationRequest.findMany({
    where: { enquiry: { not: "" } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell user={user}>
      <ConsultationManagerClient
        initialItems={items.map((i) => ({
          ...i,
          createdAt: i.createdAt.toISOString(),
        }))}
        title="Contact Enquiries"
        subtitle="Filter of submitted consultation requests that include written enquiry details."
        canDelete={canDeleteContent(user.role)}
      />
    </AdminShell>
  );
}
