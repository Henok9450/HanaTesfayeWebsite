"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Send, ShieldAlert, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { StatusBadge } from "./StatusBadge";

interface Trans {
  title: string;
  summary: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

const emptyTrans: Trans = {
  title: "",
  summary: "",
  description: "",
  seoTitle: "",
  seoDescription: "",
};

export function PortfolioEditor({
  mode,
  entryId,
  initial,
  categories,
  mediaAssets,
}: {
  mode: "create" | "edit";
  entryId?: string;
  initial?: {
    slug: string;
    status: string;
    visibility: "PRIVATE" | "PUBLIC";
    isAnonymized: boolean;
    confidentialityConfirmed: boolean;
    featured: boolean;
    yearOrDate: string;
    industry: string;
    servicesInvolved: string;
    clientName: string;
    categoryId: string;
    featuredImageId: string;
    en: Trans;
    am: Trans;
  };
  categories: { id: string; nameEn: string }[];
  mediaAssets: { id: string; filename: string; url: string }[];
}) {
  const router = useRouter();
  const [langTab, setLangTab] = useState<"en" | "am">("en");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [status, setStatus] = useState(initial?.status || "DRAFT");
  const [visibility, setVisibility] = useState<"PRIVATE" | "PUBLIC">(
    initial?.visibility || "PRIVATE"
  );
  const [isAnonymized, setIsAnonymized] = useState(initial?.isAnonymized ?? true);
  const [confidentialityConfirmed, setConfidentialityConfirmed] = useState(
    initial?.confidentialityConfirmed ?? false
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [yearOrDate, setYearOrDate] = useState(initial?.yearOrDate || "");
  const [industry, setIndustry] = useState(initial?.industry || "");
  const [servicesInvolved, setServicesInvolved] = useState(
    initial?.servicesInvolved || ""
  );
  const [clientName, setClientName] = useState(initial?.clientName || "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId || "");
  const [featuredImageId, setFeaturedImageId] = useState(
    initial?.featuredImageId || ""
  );
  const [en, setEn] = useState<Trans>(initial?.en || emptyTrans);
  const [am, setAm] = useState<Trans>(initial?.am || emptyTrans);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const active = langTab === "en" ? en : am;
  const setActive = (patch: Partial<Trans>) => {
    if (langTab === "en") setEn((p) => ({ ...p, ...patch }));
    else setAm((p) => ({ ...p, ...patch }));
  };

  const handleSave = async (targetStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED") => {
    if (!en.title.trim()) {
      setFeedback({ type: "err", text: "English title is required." });
      return;
    }

    if (
      targetStatus === "PUBLISHED" &&
      visibility === "PUBLIC" &&
      !confidentialityConfirmed
    ) {
      setFeedback({
        type: "err",
        text: "You must confirm client confidentiality compliance before publishing publicly.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const url =
        mode === "create"
          ? "/api/admin/portfolio"
          : `/api/admin/portfolio/${entryId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug || undefined,
          status: targetStatus,
          visibility,
          isAnonymized,
          confidentialityConfirmed,
          featured,
          yearOrDate,
          industry,
          servicesInvolved,
          clientName,
          categoryId: categoryId || null,
          featuredImageId: featuredImageId || null,
          en,
          am,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        item?: { id: string; slug: string; status: string };
        error?: string;
      } | null;

      if (!res.ok || !data?.item) {
        setFeedback({ type: "err", text: data?.error || "Unable to save entry." });
        setSaving(false);
        return;
      }

      setStatus(data.item.status);
      setSlug(data.item.slug);
      setFeedback({ type: "ok", text: `Saved (${data.item.status}).` });
      if (mode === "create") {
        router.push(`/admin/portfolio/${data.item.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b editorial-border pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link
            href="/admin/portfolio"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Selected Experience</span>
          </Link>
          <div className="flex items-center gap-3 pt-1">
            <h1 className="font-serif text-3xl font-medium text-forest">
              {mode === "create" ? "New Experience Entry" : en.title || "Edit Entry"}
            </h1>
            <StatusBadge status={status} />
            <StatusBadge status={visibility} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("DRAFT")}
            className="inline-flex items-center gap-1.5 border border-forest px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest/5"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("PUBLISHED")}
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex border-b editorial-border">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider border-b-2 ${
                langTab === "en" ? "border-gold text-forest bg-ivory-soft" : "border-transparent text-muted"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLangTab("am")}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider border-b-2 ${
                langTab === "am" ? "border-gold text-forest bg-ivory-soft" : "border-transparent text-muted"
              }`}
            >
              Amharic (አማርኛ)
            </button>
          </div>

          <div className="border editorial-border bg-ivory-soft p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider">
                Engagement Title ({langTab.toUpperCase()}) *
              </label>
              <input
                type="text"
                value={active.title}
                onChange={(e) => setActive({ title: e.target.value })}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-base font-serif"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider">
                Summary ({langTab.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={active.summary}
                onChange={(e) => setActive({ summary: e.target.value })}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider">
                Detailed Description ({langTab.toUpperCase()})
              </label>
              <RichTextEditor
                value={active.description}
                onChange={(html) => setActive({ description: html })}
              />
            </div>

            <div className="border-t editorial-border pt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs text-muted">SEO Title</label>
                <input
                  type="text"
                  value={active.seoTitle}
                  onChange={(e) => setActive({ seoTitle: e.target.value })}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-muted">SEO Description</label>
                <input
                  type="text"
                  value={active.seoDescription}
                  onChange={(e) => setActive({ seoDescription: e.target.value })}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          {/* Confidentiality Box */}
          <div className="border border-burgundy/40 bg-ivory-soft p-6 space-y-4">
            <div className="flex items-center gap-2 text-burgundy">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <h2 className="font-serif text-xl font-medium">
                Confidentiality Controls
              </h2>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-muted">Visibility</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as "PRIVATE" | "PUBLIC")}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              >
                <option value="PRIVATE">Private (Internal Only)</option>
                <option value="PUBLIC">Public (Visible on Selected Experience)</option>
              </select>
            </div>

            <label className="flex items-start gap-2 text-xs text-charcoal">
              <input
                type="checkbox"
                checked={isAnonymized}
                onChange={(e) => setIsAnonymized(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Anonymize client identity (client name is never shown on public pages)
              </span>
            </label>

            <label className="flex items-start gap-2 text-xs text-burgundy font-medium">
              <input
                type="checkbox"
                checked={confidentialityConfirmed}
                onChange={(e) => setConfidentialityConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm this entry contains no confidential or privileged client
                information and is verified by Hana Tesfaye.
              </span>
            </label>
          </div>

          <div className="border editorial-border bg-ivory-soft p-6 space-y-4">
            <h2 className="font-serif text-xl font-medium text-forest">Details</h2>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Date / Year</label>
              <input
                type="text"
                placeholder="e.g., 2025"
                value={yearOrDate}
                onChange={(e) => setYearOrDate(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Services Involved</label>
              <input
                type="text"
                value={servicesInvolved}
                onChange={(e) => setServicesInvolved(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">
                Client Name (Optional — Hidden if Anonymized)
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs text-muted">Featured Image</label>
              <select
                value={featuredImageId}
                onChange={(e) => setFeaturedImageId(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {mediaAssets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.filename}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Featured Entry</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
