import Link from "next/link";
import { ContentType, PublishStatus, ConsultationStatus } from "@prisma/client";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminOverviewPage() {
  const user = await requireAdminPage();

  const [
    publishedCount,
    draftCount,
    perspectivesCount,
    notesCount,
    portfolioCount,
    pendingConsultationsCount,
    recentlyPublished,
    recentlyUpdated,
  ] = await Promise.all([
    prisma.contentItem.count({ where: { status: PublishStatus.PUBLISHED } }),
    prisma.contentItem.count({ where: { status: PublishStatus.DRAFT } }),
    prisma.contentItem.count({ where: { type: ContentType.PERSPECTIVE } }),
    prisma.contentItem.count({ where: { type: ContentType.PRACTICAL_NOTE } }),
    prisma.portfolioEntry.count(),
    prisma.consultationRequest.count({
      where: { status: { in: [ConsultationStatus.NEW, ConsultationStatus.CONTACTED] } },
    }),
    prisma.contentItem.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { publishedAt: "desc" },
      take: 5,
      include: { translations: { where: { locale: "en" } } },
    }),
    prisma.contentItem.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { translations: { where: { locale: "en" } } },
    }),
  ]);

  const metrics = [
    { label: "Total Published Content", value: publishedCount, href: "/admin/content" },
    { label: "Draft Content", value: draftCount, href: "/admin/content?status=DRAFT" },
    { label: "Total Perspectives", value: perspectivesCount, href: "/admin/perspectives" },
    { label: "Total Practical Notes", value: notesCount, href: "/admin/practical-notes" },
    { label: "Selected Experience", value: portfolioCount, href: "/admin/portfolio" },
    {
      label: "Pending Consultations",
      value: pendingConsultationsCount,
      href: "/admin/consultations",
    },
  ];

  return (
    <AdminShell user={user}>
      <div className="space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b editorial-border pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
              Editorial &amp; Practice Operations
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-forest">
              Dashboard Overview
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/perspectives/new"
              className="bg-forest px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
            >
              + New Perspective
            </Link>
            <Link
              href="/admin/practical-notes/new"
              className="border border-forest px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest/5"
            >
              + New Practical Note
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((m) => (
            <Link
              key={m.label}
              href={m.href}
              className="border editorial-border bg-ivory-soft p-6 transition-colors hover:border-forest"
            >
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                {m.label}
              </p>
              <p className="mt-3 font-serif text-4xl font-medium text-forest">{m.value}</p>
            </Link>
          ))}
        </div>

        {/* Recently Published & Recently Updated */}
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
          <section className="border editorial-border bg-ivory-soft p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-forest">
              Recently Published
            </h2>
            {recentlyPublished.length === 0 ? (
              <p className="text-sm text-muted py-4">No published content yet.</p>
            ) : (
              <div className="divide-y divide-charcoal/10">
                {recentlyPublished.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/content/${item.id}`}
                        className="text-sm font-medium text-forest hover:text-gold truncate block"
                      >
                        {item.translations[0]?.title || item.slug}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {item.type.replace(/_/g, " ")} •{" "}
                        {item.publishedAt
                          ? new Date(item.publishedAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border editorial-border bg-ivory-soft p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-forest">
              Recently Updated
            </h2>
            {recentlyUpdated.length === 0 ? (
              <p className="text-sm text-muted py-4">No content items yet.</p>
            ) : (
              <div className="divide-y divide-charcoal/10">
                {recentlyUpdated.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/content/${item.id}`}
                        className="text-sm font-medium text-forest hover:text-gold truncate block"
                      >
                        {item.translations[0]?.title || item.slug}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {item.type.replace(/_/g, " ")} • Updated{" "}
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
