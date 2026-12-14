"use client";

import { useState } from "react";
import { StatusBadge } from "./StatusBadge";
import { ConfirmDialog } from "./ConfirmDialog";
import { Trash2, Save } from "lucide-react";

export interface ConsultationRow {
  id: string;
  fullName: string;
  phone: string;
  preferredLanguage: string;
  serviceCategory: string;
  preferredDate: string;
  enquiry: string;
  status: string;
  internalNotes: string;
  createdAt: string;
}

const STATUSES = ["NEW", "CONTACTED", "SCHEDULED", "COMPLETED", "CANCELLED"] as const;

export function ConsultationManagerClient({
  initialItems,
  title,
  subtitle,
  canDelete,
}: {
  initialItems: ConsultationRow[];
  title: string;
  subtitle: string;
  canDelete: boolean;
}) {
  const [items, setItems] = useState<ConsultationRow[]>(initialItems);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selected, setSelected] = useState<ConsultationRow | null>(
    initialItems[0] || null
  );
  const [notesDraft, setNotesDraft] = useState(initialItems[0]?.internalNotes || "");
  const [statusDraft, setStatusDraft] = useState(initialItems[0]?.status || "NEW");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const visible = items.filter(
    (i) => filterStatus === "ALL" || i.status === filterStatus
  );

  const selectRow = (row: ConsultationRow) => {
    setSelected(row);
    setNotesDraft(row.internalNotes);
    setStatusDraft(row.status);
    setMessage("");
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setMessage("");
    const res = await fetch(`/api/admin/consultations/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: statusDraft, internalNotes: notesDraft }),
    });
    if (res.ok) {
      const updated = { ...selected, status: statusDraft, internalNotes: notesDraft };
      setSelected(updated);
      setItems((prev) => prev.map((i) => (i.id === selected.id ? updated : i)));
      setMessage("Consultation updated.");
    } else {
      setMessage("Unable to save changes.");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/consultations/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      const next = items.filter((i) => i.id !== deleteId);
      setItems(next);
      if (selected?.id === deleteId) {
        setSelected(next[0] || null);
      }
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b editorial-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-charcoal/20 bg-ivory-soft px-4 py-2 text-sm"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="border editorial-border bg-ivory-soft p-12 text-center text-sm text-muted">
          No consultation requests match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <div className="xl:col-span-7 overflow-x-auto border editorial-border bg-ivory-soft">
            <table className="w-full text-left text-sm">
              <thead className="border-b editorial-border bg-ivory text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Requested Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {visible.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => selectRow(row)}
                    className={`cursor-pointer transition-colors ${
                      selected?.id === row.id ? "bg-forest/5" : "hover:bg-ivory/60"
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-forest">{row.fullName}</p>
                      <p className="text-xs text-muted">
                        {row.phone} • {row.preferredLanguage}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">{row.serviceCategory}</td>
                    <td className="px-4 py-3.5 text-xs">{row.preferredDate}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className="xl:col-span-5 border editorial-border bg-ivory-soft p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-forest">
                    {selected.fullName}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Submitted {new Date(selected.createdAt).toLocaleString()}
                  </p>
                </div>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setDeleteId(selected.id)}
                    className="p-1.5 text-charcoal/60 hover:text-burgundy"
                    title="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-3 border-y editorial-border py-4 text-xs">
                <div>
                  <dt className="text-muted">Phone / WhatsApp</dt>
                  <dd className="font-medium text-charcoal mt-0.5">{selected.phone}</dd>
                </div>
                <div>
                  <dt className="text-muted">Language</dt>
                  <dd className="font-medium text-charcoal mt-0.5">
                    {selected.preferredLanguage}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Category</dt>
                  <dd className="font-medium text-charcoal mt-0.5">
                    {selected.serviceCategory}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Preferred Date</dt>
                  <dd className="font-medium text-charcoal mt-0.5">
                    {selected.preferredDate}
                  </dd>
                </div>
              </dl>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                  Brief Enquiry
                </p>
                <p className="mt-1.5 text-sm text-charcoal/85 bg-ivory p-3 border editorial-border">
                  {selected.enquiry || "No additional enquiry text provided."}
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Status
                </label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Private Internal Notes (Admin Only)
                </label>
                <textarea
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Conflict check notes, follow-up summary..."
                  className="w-full border border-charcoal/20 bg-ivory p-3 text-sm"
                />
              </div>

              {message && <p className="text-xs font-medium text-forest">{message}</p>}

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex w-full items-center justify-center gap-2 bg-forest px-5 py-3 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
              >
                <Save className="h-4 w-4 text-gold-light" />
                <span>{saving ? "Saving..." : "Update Consultation"}</span>
              </button>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Consultation Record"
        message="This will permanently remove this consultation request and its internal notes."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
