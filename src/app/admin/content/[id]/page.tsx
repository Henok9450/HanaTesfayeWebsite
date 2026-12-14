import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEditorLookups } from "@/lib/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentEditor } from "@/components/admin/ContentEditor";

export default async function EditContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdminPage();
  const { id } = await params;

  const [item, lookups] = await Promise.all([
    prisma.contentItem.findUnique({
      where: { id },
      include: {
        translations: true,
        tags: true,
        revisions: {
          orderBy: { createdAt: "desc" },
          take: 15,
          include: { editor: { select: { name: true } } },
        },
      },
    }),
    getEditorLookups(),
  ]);

  if (!item) {
    notFound();
  }

  const en = item.translations.find((t) => t.locale === "en");
  const am = item.translations.find((t) => t.locale === "am");

  const backHref =
    item.type === "PERSPECTIVE"
      ? "/admin/perspectives"
      : item.type === "PRACTICAL_NOTE"
        ? "/admin/practical-notes"
        : "/admin/articles";

  return (
    <AdminShell user={user}>
      <ContentEditor
        mode="edit"
        contentId={item.id}
        initialType={item.type}
        initialStatus={item.status}
        initialSlug={item.slug}
        initialFeatured={item.featured}
        initialFeaturedHome={item.featuredHome}
        initialReadTime={item.readTimeMinutes}
        initialAuthor={item.authorName}
        initialCategoryId={item.categoryId}
        initialFeaturedImageId={item.featuredImageId}
        initialLegalTopic={item.legalTopic}
        initialScheduledAt={item.scheduledAt ? item.scheduledAt.toISOString() : null}
        initialTagIds={item.tags.map((t) => t.tagId)}
        initialEn={
          en
            ? {
                title: en.title,
                excerpt: en.excerpt,
                bodyHtml: en.bodyHtml,
                quotations: en.quotations,
                references: en.references,
                seoTitle: en.seoTitle,
                seoDescription: en.seoDescription,
                canonicalUrl: en.canonicalUrl,
                ogImageUrl: en.ogImageUrl,
              }
            : undefined
        }
        initialAm={
          am
            ? {
                title: am.title,
                excerpt: am.excerpt,
                bodyHtml: am.bodyHtml,
                quotations: am.quotations,
                references: am.references,
                seoTitle: am.seoTitle,
                seoDescription: am.seoDescription,
                canonicalUrl: am.canonicalUrl,
                ogImageUrl: am.ogImageUrl,
              }
            : undefined
        }
        categories={lookups.categories}
        tags={lookups.tags}
        mediaAssets={lookups.mediaAssets}
        revisions={item.revisions.map((r) => ({
          id: r.id,
          note: r.note,
          createdAt: r.createdAt.toISOString(),
          editor: r.editor,
        }))}
        backHref={backHref}
      />
    </AdminShell>
  );
}
