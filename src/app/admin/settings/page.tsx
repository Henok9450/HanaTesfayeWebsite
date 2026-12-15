import { Role } from "@prisma/client";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsFormClient } from "@/components/admin/SettingsFormClient";

export default async function AdminSettingsPage() {
  const user = await requireAdminPage([Role.SUPER_ADMIN, Role.ADMIN]);
  const rows = await prisma.siteSetting.findMany();
  const initialValues: Record<string, string> = {};
  for (const r of rows) initialValues[r.key] = r.value;

  return (
    <AdminShell user={user}>
      <SettingsFormClient
        title="General Settings"
        subtitle="Manage practice contact details, office addresses, and consultation data retention."
        initialValues={initialValues}
        fields={[
          { key: "siteName", label: "Practice Display Name (English)" },
          { key: "siteNameAm", label: "Practice Display Name (Amharic)" },
          { key: "contactEmail", label: "Contact Email" },
          { key: "contactPhone", label: "Primary Telephone" },
          { key: "secondaryPhone", label: "Secondary Telephone" },
          { key: "whatsappNumber", label: "WhatsApp Number (digits with country code)" },
          { key: "telegramUsername", label: "Telegram Username or Phone (e.g. +251955333858)" },
          { key: "officeAddressEn", label: "Office Address (English)", multiline: true },
          { key: "officeAddressAm", label: "Office Address (Amharic)", multiline: true },
          {
            key: "consultationRetentionDays",
            label: "Consultation Data Retention (Days)",
          },
        ]}
      />
    </AdminShell>
  );
}
