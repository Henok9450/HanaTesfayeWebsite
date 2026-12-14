"use client";

import { useState } from "react";
import { Save, Loader2, CheckCircle2 } from "lucide-react";

export function SettingsFormClient({
  title,
  subtitle,
  fields,
  initialValues,
}: {
  title: string;
  subtitle: string;
  fields: { key: string; label: string; multiline?: boolean }[];
  initialValues: Record<string, string>;
}) {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: values }),
    });
    if (res.ok) setSaved(true);
    setSaving(false);
  };

  return (
    <div className="space-y-8">
      <div className="border-b editorial-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-3xl border editorial-border bg-ivory-soft p-6 sm:p-8 space-y-5"
      >
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
              {f.label}
            </label>
            {f.multiline ? (
              <textarea
                rows={3}
                value={values[f.key] || ""}
                onChange={(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            ) : (
              <input
                type="text"
                value={values[f.key] || ""}
                onChange={(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            )}
          </div>
        ))}

        {saved && (
          <p className="flex items-center gap-2 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="h-4 w-4" />
            <span>Settings saved and public cache revalidated.</span>
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-forest px-6 py-3 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-gold-light" />}
          <span>Save Settings</span>
        </button>
      </form>
    </div>
  );
}
