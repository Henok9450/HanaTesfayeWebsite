import { Role } from "@prisma/client";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsFormClient } from "@/components/admin/SettingsFormClient";

export default async function AdminSeoPage() {
  const user = await requireAdminPage([Role.SUPER_ADMIN, Role.ADMIN, Role.EDITOR]);
  const rows = await prisma.siteSetting.findMany();
  const initialValues: Record<string, string> = {};
  for (const r of rows) initialValues[r.key] = r.value;

  return (
    <AdminShell user={user}>
      <SettingsFormClient
        title="SEO Settings"
        subtitle="Configure default search metadata across English and Amharic. Sitemap updates automatically when content is published or unpublished."
        initialValues={initialValues}
        fields={[
          { key: "defaultSeoTitleEn", label: "Default SEO Title (English)" },
          {
            key: "defaultSeoDescriptionEn",
            label: "Default Meta Description (English)",
            multiline: true,
          },
          { key: "defaultSeoTitleAm", label: "Default SEO Title (Amharic)" },
          {
            key: "defaultSeoDescriptionAm",
            label: "Default Meta Description (Amharic)",
            multiline: true,
          },
        ]}
      />
    </AdminShell>
  );
}
