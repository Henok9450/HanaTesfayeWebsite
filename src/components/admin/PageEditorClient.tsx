"use client";

import { useState } from "react";
import Link from "next/link";
import { Save, Send, Eye, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  translations: {
    locale: string;
    contentJson: string;
    draftJson: string | null;
    seoTitle: string;
    seoDescription: string;
  }[];
}

export function PageEditorClient({
  pages,
  initialSlug,
  heading,
  subtitle,
}: {
  pages: PageRecord[];
  initialSlug?: string;
  heading: string;
  subtitle: string;
}) {
  const [selectedSlug, setSelectedSlug] = useState(
    initialSlug || pages[0]?.slug || "home"
  );
  const [locale, setLocale] = useState<"en" | "am">("en");

  const currentPage = pages.find((p) => p.slug === selectedSlug) || pages[0];
  const currentTrans = currentPage?.translations.find((t) => t.locale === locale);

  const [contentJson, setContentJson] = useState(
    currentTrans?.draftJson || currentTrans?.contentJson || "{}"
  );
  const [seoTitle, setSeoTitle] = useState(currentTrans?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    currentTrans?.seoDescription || ""
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const switchSelection = (nextSlug: string, nextLocale: "en" | "am") => {
    setSelectedSlug(nextSlug);
    setLocale(nextLocale);
    const p = pages.find((item) => item.slug === nextSlug);
    const tr = p?.translations.find((t) => t.locale === nextLocale);
    setContentJson(tr?.draftJson || tr?.contentJson || "{}");
    setSeoTitle(tr?.seoTitle || "");
    setSeoDescription(tr?.seoDescription || "");
    setFeedback(null);
  };

  const handleSave = async (mode: "draft" | "publish") => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/pages/${selectedSlug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          mode,
          contentJson,
          seoTitle,
          seoDescription,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setFeedback({ type: "err", text: data?.error || "Unable to save page." });
      } else {
        setFeedback({
          type: "ok",
          text:
            mode === "publish"
              ? "Page published to live website."
              : "Draft saved for preview.",
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  const previewHref =
    selectedSlug === "home" || selectedSlug === "footer" || selectedSlug === "navigation"
      ? `/${locale}?preview=1`
      : `/${locale}/${selectedSlug}?preview=1`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b editorial-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href={previewHref}
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-charcoal/25 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-charcoal hover:border-forest"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="inline-flex items-center gap-1.5 border border-forest px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest/5"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("publish")}
            className="inline-flex items-center gap-1.5 bg-forest px-4 py-2 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
          >
            <Send className="h-3.5 w-3.5 text-gold-light" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-900/30 bg-emerald-950/5 text-emerald-950"
              : "border-burgundy/40 bg-burgundy/5 text-burgundy"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!initialSlug && (
          <select
            value={selectedSlug}
            onChange={(e) => switchSelection(e.target.value, locale)}
            className="border border-charcoal/20 bg-ivory-soft px-4 py-2 text-sm font-medium text-forest"
          >
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>
        )}

        <div className="flex border border-charcoal/20 bg-ivory-soft">
          <button
            type="button"
            onClick={() => switchSelection(selectedSlug, "en")}
            className={`px-4 py-2 text-xs font-medium uppercase tracking-wider ${
              locale === "en" ? "bg-forest text-ivory" : "text-charcoal"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => switchSelection(selectedSlug, "am")}
            className={`px-4 py-2 text-xs font-medium uppercase tracking-wider ${
              locale === "am" ? "bg-forest text-ivory" : "text-charcoal"
            }`}
          >
            Amharic (አማርኛ)
          </button>
        </div>
      </div>

      <div className="border editorial-border bg-ivory-soft p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs text-muted">SEO Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs text-muted">SEO Meta Description</label>
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
            Structured Page Content ({locale.toUpperCase()})
          </label>
          <p className="text-xs text-muted">
            Edit text values inside the structured fields below without altering layout
            keys. Always validate JSON syntax before publishing.
          </p>
          <textarea
            rows={20}
            value={contentJson}
            onChange={(e) => setContentJson(e.target.value)}
            className="w-full border border-charcoal/20 bg-ivory p-4 font-mono text-xs leading-relaxed focus:border-forest focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
