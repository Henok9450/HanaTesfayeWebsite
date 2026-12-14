"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Copy, Trash2, Edit, ExternalLink, Plus } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { ConfirmDialog } from "./ConfirmDialog";

export interface ContentRow {
  id: string;
  type: "PERSPECTIVE" | "PRACTICAL_NOTE" | "ARTICLE";
  slug: string;
  status: string;
  featured: boolean;
  featuredHome: boolean;
  updatedAt: string;
  publishedAt: string | null;
  category: { nameEn: string } | null;
  translations: { locale: string; title: string }[];
}

export function ContentManager({
  initialItems,
  fixedType,
  title,
  subtitle,
  createHref,
  createLabel,
  canDelete,
}: {
  initialItems: ContentRow[];
  fixedType?: "PERSPECTIVE" | "PRACTICAL_NOTE" | "ARTICLE";
  title: string;
  subtitle: string;
  createHref: string;
  createLabel: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<ContentRow[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState(fixedType || "ALL");
  const [deleteTarget, setDeleteTarget] = useState<ContentRow | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const filtered = items.filter((item) => {
    const enTitle = item.translations.find((t) => t.locale === "en")?.title || "";
    const amTitle = item.translations.find((t) => t.locale === "am")?.title || "";
    const matchesSearch =
      !search ||
      enTitle.toLowerCase().includes(search.toLowerCase()) ||
      amTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    const matchesType = typeFilter === "ALL" || item.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDuplicate = async (id: string) => {
    const res = await fetch(`/api/admin/content/${id}`, { method: "POST" });
    if (res.ok) {
      showToast("Content duplicated as draft.");
      router.refresh();
      const refreshed = await fetch(
        `/api/admin/content${fixedType ? `?type=${fixedType}` : ""}`
      );
      if (refreshed.ok) {
        const data = (await refreshed.json()) as { items: ContentRow[] };
        setItems(data.items);
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/content/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      showToast("Content deleted.");
    } else {
      showToast("Unable to delete content.");
    }
    setDeleteTarget(null);
  };

  const publicUrlFor = (row: ContentRow) => {
    const segment =
      row.type === "PERSPECTIVE"
        ? "perspectives"
        : row.type === "PRACTICAL_NOTE"
          ? "practical-notes"
          : "articles";
    return `/en/${segment}/${row.slug}${row.status !== "PUBLISHED" ? "?preview=1" : ""}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b editorial-border pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <Link
          href={createHref}
          className="inline-flex items-center gap-2 bg-forest px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4 text-gold-light" />
          <span>{createLabel}</span>
        </Link>
      </div>

      {toast && (
        <div className="border border-forest/30 bg-ivory-soft px-4 py-3 text-xs font-medium text-forest">
          {toast}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search by title or slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-charcoal/20 bg-ivory-soft pl-9 pr-4 py-2.5 text-sm focus:border-forest focus:outline-none"
          />
        </div>

        {!fixedType && (
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-charcoal/20 bg-ivory-soft px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
          >
            <option value="ALL">All Types</option>
            <option value="PERSPECTIVE">Perspectives</option>
            <option value="PRACTICAL_NOTE">Practical Notes</option>
            <option value="ARTICLE">Articles</option>
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-charcoal/20 bg-ivory-soft px-3.5 py-2.5 text-sm focus:border-forest focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="border editorial-border bg-ivory-soft p-12 text-center text-sm text-muted">
          No matching entries found.
        </div>
      ) : (
        <div className="overflow-x-auto border editorial-border bg-ivory-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b editorial-border bg-ivory text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3.5 font-medium">Title (EN / AM)</th>
                <th className="px-4 py-3.5 font-medium">Type</th>
                <th className="px-4 py-3.5 font-medium">Category</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium">Updated</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {filtered.map((row) => {
                const enTitle =
                  row.translations.find((t) => t.locale === "en")?.title || row.slug;
                const amTitle =
                  row.translations.find((t) => t.locale === "am")?.title || "";

                return (
                  <tr key={row.id} className="hover:bg-ivory/60">
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/content/${row.id}`}
                        className="font-medium text-forest hover:text-gold block"
                      >
                        {enTitle}
                      </Link>
                      {amTitle && (
                        <p className="text-xs text-muted mt-0.5 truncate max-w-md">
                          {amTitle}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-charcoal/80">
                      {row.type.replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-4 text-xs text-charcoal/80">
                      {row.category?.nameEn || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-4 text-xs text-muted">
                      {new Date(row.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={publicUrlFor(row)}
                          target="_blank"
                          title="Preview / View"
                          className="p-1.5 text-charcoal/70 hover:text-forest"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/content/${row.id}`}
                          title="Edit"
                          className="p-1.5 text-charcoal/70 hover:text-forest"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(row.id)}
                          title="Duplicate"
                          className="p-1.5 text-charcoal/70 hover:text-forest"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            title="Delete"
                            className="p-1.5 text-charcoal/70 hover:text-burgundy"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Content"
        message="Are you sure you want to permanently delete this entry and all its translations and revision history?"
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
