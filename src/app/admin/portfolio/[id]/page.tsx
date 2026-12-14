import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEditorLookups } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { PortfolioEditor } from "@/components/admin/PortfolioEditor";

export default async function EditPortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdminPage();
  const { id } = await params;

  const [entry, lookups] = await Promise.all([
    prisma.portfolioEntry.findUnique({
      where: { id },
      include: { translations: true },
    }),
    getEditorLookups(),
  ]);

  if (!entry) notFound();

  const en = entry.translations.find((t) => t.locale === "en");
  const am = entry.translations.find((t) => t.locale === "am");

  return (
    <AdminShell user={user}>
      <PortfolioEditor
        mode="edit"
        entryId={entry.id}
        categories={lookups.categories}
        mediaAssets={lookups.mediaAssets}
        initial={{
          slug: entry.slug,
          status: entry.status,
          visibility: entry.visibility,
          isAnonymized: entry.isAnonymized,
          confidentialityConfirmed: entry.confidentialityConfirmed,
          featured: entry.featured,
          yearOrDate: entry.yearOrDate,
          industry: entry.industry,
          servicesInvolved: entry.servicesInvolved,
          clientName: entry.clientName,
          categoryId: entry.categoryId || "",
          featuredImageId: entry.featuredImageId || "",
          en: {
            title: en?.title || "",
            summary: en?.summary || "",
            description: en?.description || "",
            seoTitle: en?.seoTitle || "",
            seoDescription: en?.seoDescription || "",
          },
          am: {
            title: am?.title || "",
            summary: am?.summary || "",
            description: am?.description || "",
            seoTitle: am?.seoTitle || "",
            seoDescription: am?.seoDescription || "",
          },
        }}
      />
    </AdminShell>
  );
}
