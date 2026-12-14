"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Shield, ExternalLink } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { ConfirmDialog } from "./ConfirmDialog";

export interface PortfolioRow {
  id: string;
  slug: string;
  status: string;
  visibility: string;
  isAnonymized: boolean;
  yearOrDate: string;
  industry: string;
  updatedAt: string;
  translations: { locale: string; title: string }[];
}

export function PortfolioManager({
  initialItems,
  canDelete,
}: {
  initialItems: PortfolioRow[];
  canDelete: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioRow | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/portfolio/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b editorial-border pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">
            Selected Experience
          </h1>
          <p className="mt-1 text-sm text-muted">
            Verified professional work with strict client confidentiality and anonymization controls.
          </p>
        </div>
        <Link
          href="/admin/portfolio/new"
          className="inline-flex items-center gap-2 bg-forest px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4 text-gold-light" />
          <span>New Experience Entry</span>
        </Link>
      </div>

      <div className="flex items-start gap-3 border-l-2 border-burgundy bg-ivory-soft p-4 text-xs text-charcoal/85">
        <Shield className="h-4 w-4 shrink-0 text-burgundy mt-0.5" />
        <p>
          <strong>Confidentiality Standard:</strong> Entries default to{" "}
          <strong>Private</strong> and <strong>Anonymized</strong>. Never publish client
          names or sensitive matter details without explicit client authorization and
          confirmation.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="border editorial-border bg-ivory-soft p-12 text-center text-sm text-muted">
          No Selected Experience entries yet. Create verified entries only when supplied by
          Hana Tesfaye.
        </div>
      ) : (
        <div className="overflow-x-auto border editorial-border bg-ivory-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b editorial-border bg-ivory text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3.5 font-medium">Title</th>
                <th className="px-4 py-3.5 font-medium">Industry / Year</th>
                <th className="px-4 py-3.5 font-medium">Visibility</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {items.map((row) => {
                const title = row.translations.find((t) => t.locale === "en")?.title || row.slug;
                return (
                  <tr key={row.id} className="hover:bg-ivory/60">
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/portfolio/${row.id}`}
                        className="font-medium text-forest hover:text-gold"
                      >
                        {title}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {row.isAnonymized ? "Anonymized" : "Client Named"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-charcoal/80">
                      {[row.industry, row.yearOrDate].filter(Boolean).join(" • ") || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={row.visibility} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {row.status === "PUBLISHED" && row.visibility === "PUBLIC" && (
                          <Link
                            href={`/en/selected-experience/${row.slug}`}
                            target="_blank"
                            className="p-1.5 text-charcoal/70 hover:text-forest"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/portfolio/${row.id}`}
                          className="p-1.5 text-charcoal/70 hover:text-forest"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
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
        title="Delete Experience Entry"
        message="Are you sure you want to delete this Selected Experience entry?"
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
