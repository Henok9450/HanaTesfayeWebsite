"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface TaxItem {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
  scope?: string;
}

export function TaxonomyManager({
  kind,
  title,
  subtitle,
  initialItems,
  canDelete,
}: {
  kind: "category" | "tag";
  title: string;
  subtitle: string;
  initialItems: TaxItem[];
  canDelete: boolean;
}) {
  const [items, setItems] = useState<TaxItem[]>(initialItems);
  const [nameEn, setNameEn] = useState("");
  const [nameAm, setNameAm] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;
    setSaving(true);
    const res = await fetch("/api/admin/taxonomies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, nameEn, nameAm }),
    });
    if (res.ok) {
      const data = (await res.json()) as { category?: TaxItem; tag?: TaxItem };
      const created = data.category || data.tag;
      if (created) setItems((prev) => [...prev, created]);
      setNameEn("");
      setNameAm("");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/taxonomies?kind=${kind}&id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b editorial-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border editorial-border bg-ivory-soft p-6 sm:grid-cols-3 sm:items-end"
      >
        <div className="space-y-1">
          <label className="block text-xs text-muted">Name (English) *</label>
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs text-muted">Name (Amharic)</label>
          <input
            type="text"
            value={nameAm}
            onChange={(e) => setNameAm(e.target.value)}
            className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 bg-forest px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4 text-gold-light" />
          <span>Add {kind === "category" ? "Category" : "Tag"}</span>
        </button>
      </form>

      <div className="overflow-x-auto border editorial-border bg-ivory-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b editorial-border bg-ivory text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">English</th>
              <th className="px-4 py-3 font-medium">Amharic</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              {canDelete && <th className="px-4 py-3 font-medium text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium text-forest">{item.nameEn}</td>
                <td className="px-4 py-3 text-charcoal/80">{item.nameAm || "—"}</td>
                <td className="px-4 py-3 text-xs text-muted">{item.slug}</td>
                {canDelete && (
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-charcoal/60 hover:text-burgundy"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
