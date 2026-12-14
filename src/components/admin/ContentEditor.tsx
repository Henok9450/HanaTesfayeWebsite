"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  Send,
  Calendar,
  Archive,
  Eye,
  RotateCcw,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { StatusBadge } from "./StatusBadge";

interface TranslationFields {
  title: string;
  excerpt: string;
  bodyHtml: string;
  quotations: string;
  references: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogImageUrl: string;
}

export interface EditorProps {
  mode: "create" | "edit";
  contentId?: string;
  initialType: "PERSPECTIVE" | "PRACTICAL_NOTE" | "ARTICLE";
  initialStatus?: string;
  initialSlug?: string;
  initialFeatured?: boolean;
  initialFeaturedHome?: boolean;
  initialReadTime?: number;
  initialAuthor?: string;
  initialCategoryId?: string | null;
  initialFeaturedImageId?: string | null;
  initialLegalTopic?: string;
  initialScheduledAt?: string | null;
  initialTagIds?: string[];
  initialEn?: TranslationFields;
  initialAm?: TranslationFields;
  categories: { id: string; nameEn: string }[];
  tags: { id: string; nameEn: string }[];
  mediaAssets: { id: string; filename: string; url: string }[];
  revisions?: {
    id: string;
    note: string;
    createdAt: string;
    editor: { name: string } | null;
  }[];
  backHref: string;
}

const emptyTrans: TranslationFields = {
  title: "",
  excerpt: "",
  bodyHtml: "",
  quotations: "",
  references: "",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
  ogImageUrl: "",
};

export function ContentEditor(props: EditorProps) {
  const router = useRouter();
  const [langTab, setLangTab] = useState<"en" | "am">("en");
  const [type, setType] = useState(props.initialType);
  const [status, setStatus] = useState(props.initialStatus || "DRAFT");
  const [slug, setSlug] = useState(props.initialSlug || "");
  const [featured, setFeatured] = useState(props.initialFeatured || false);
  const [featuredHome, setFeaturedHome] = useState(props.initialFeaturedHome || false);
  const [readTimeMinutes, setReadTimeMinutes] = useState(props.initialReadTime || 4);
  const [authorName, setAuthorName] = useState(
    props.initialAuthor || "Hana Tesfaye Debele (LLB, LLM)"
  );
  const [categoryId, setCategoryId] = useState(props.initialCategoryId || "");
  const [featuredImageId, setFeaturedImageId] = useState(
    props.initialFeaturedImageId || ""
  );
  const [legalTopic, setLegalTopic] = useState(props.initialLegalTopic || "");
  const [scheduledAt, setScheduledAt] = useState(
    props.initialScheduledAt ? props.initialScheduledAt.slice(0, 16) : ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(props.initialTagIds || []);
  const [en, setEn] = useState<TranslationFields>(props.initialEn || emptyTrans);
  const [am, setAm] = useState<TranslationFields>(props.initialAm || emptyTrans);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const activeTrans = langTab === "en" ? en : am;
  const setActiveTrans = (patch: Partial<TranslationFields>) => {
    if (langTab === "en") setEn((prev) => ({ ...prev, ...patch }));
    else setAm((prev) => ({ ...prev, ...patch }));
  };

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const saveContent = async (targetStatus?: string) => {
    if (!en.title.trim()) {
      setFeedback({ type: "err", text: "English title is required." });
      return;
    }

    const nextStatus = targetStatus || status;
    if (nextStatus === "SCHEDULED" && !scheduledAt) {
      setFeedback({ type: "err", text: "Please select a scheduled date and time." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      type,
      slug: slug || undefined,
      status: nextStatus,
      featured,
      featuredHome,
      readTimeMinutes: Number(readTimeMinutes) || 4,
      authorName,
      categoryId: categoryId || null,
      featuredImageId: featuredImageId || null,
      legalTopic,
      tagIds: selectedTags,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      en,
      am,
    };

    try {
      const url =
        props.mode === "create"
          ? "/api/admin/content"
          : `/api/admin/content/${props.contentId}`;
      const method = props.mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        item?: { id: string; slug: string; status: string };
        error?: string;
      } | null;

      if (!res.ok || !data?.item) {
        setFeedback({ type: "err", text: data?.error || "Unable to save content." });
        setSaving(false);
        return;
      }

      setStatus(data.item.status);
      setSlug(data.item.slug);
      setFeedback({ type: "ok", text: `Saved (${data.item.status}).` });

      if (props.mode === "create") {
        router.push(`/admin/content/${data.item.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const restoreRevision = async (revId: string) => {
    if (!props.contentId) return;
    setSaving(true);
    const res = await fetch(`/api/admin/content/${props.contentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restoreRevisionId: revId }),
    });
    if (res.ok) {
      setFeedback({ type: "ok", text: "Revision restored. Reloading..." });
      router.refresh();
      window.location.reload();
    } else {
      setFeedback({ type: "err", text: "Failed to restore revision." });
      setSaving(false);
    }
  };

  const previewSegment =
    type === "PERSPECTIVE"
      ? "perspectives"
      : type === "PRACTICAL_NOTE"
        ? "practical-notes"
        : "articles";

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b editorial-border pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link
            href={props.backHref}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to List</span>
          </Link>
          <div className="flex items-center gap-3 pt-1">
            <h1 className="font-serif text-3xl font-medium text-forest">
              {props.mode === "create"
                ? `New ${type.replace(/_/g, " ")}`
                : en.title || "Edit Content"}
            </h1>
            <StatusBadge status={status} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {props.mode === "edit" && slug && (
            <Link
              href={`/en/${previewSegment}/${slug}?preview=1`}
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-charcoal/25 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-charcoal hover:border-forest"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => saveContent("DRAFT")}
            className="inline-flex items-center gap-1.5 border border-forest px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest/5 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveContent("PUBLISHED")}
            className="inline-flex items-center gap-1.5 bg-forest px-4 py-2 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5 text-gold-light" />
            <span>Publish Now</span>
          </button>
          {status === "PUBLISHED" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveContent("ARCHIVED")}
              className="inline-flex items-center gap-1.5 border border-charcoal/25 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-muted hover:text-burgundy"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Archive</span>
            </button>
          )}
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
        {/* Main Bilingual Editor */}
        <div className="lg:col-span-8 space-y-6">
          {/* Language Tabs */}
          <div className="flex border-b editorial-border">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider border-b-2 transition-colors ${
                langTab === "en"
                  ? "border-gold text-forest bg-ivory-soft"
                  : "border-transparent text-muted hover:text-forest"
              }`}
            >
              English Version
            </button>
            <button
              type="button"
              onClick={() => setLangTab("am")}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-wider border-b-2 transition-colors ${
                langTab === "am"
                  ? "border-gold text-forest bg-ivory-soft"
                  : "border-transparent text-muted hover:text-forest"
              }`}
            >
              Amharic Version (አማርኛ)
            </button>
          </div>

          <div className="border editorial-border bg-ivory-soft p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
                Title ({langTab.toUpperCase()}) {langTab === "en" ? "*" : ""}
              </label>
              <input
                type="text"
                value={activeTrans.title}
                onChange={(e) => setActiveTrans({ title: e.target.value })}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-base font-serif focus:border-forest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
                Summary / Excerpt ({langTab.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={activeTrans.excerpt}
                onChange={(e) => setActiveTrans({ excerpt: e.target.value })}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
                Body Content ({langTab.toUpperCase()})
              </label>
              <RichTextEditor
                value={activeTrans.bodyHtml}
                onChange={(html) => setActiveTrans({ bodyHtml: html })}
              />
            </div>

            {type === "PERSPECTIVE" && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
                  Key Quotations / Highlights ({langTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={activeTrans.quotations}
                  onChange={(e) => setActiveTrans({ quotations: e.target.value })}
                  className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal/80">
                {type === "PRACTICAL_NOTE"
                  ? `Related Legislation & References (${langTab.toUpperCase()})`
                  : `References & Citations (${langTab.toUpperCase()})`}
              </label>
              <textarea
                rows={2}
                value={activeTrans.references}
                onChange={(e) => setActiveTrans({ references: e.target.value })}
                className="w-full border border-charcoal/20 bg-ivory px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
              />
            </div>

            {/* SEO Metadata */}
            <div className="border-t editorial-border pt-5 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                SEO Metadata ({langTab.toUpperCase()})
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs text-muted">SEO Title</label>
                  <input
                    type="text"
                    value={activeTrans.seoTitle}
                    onChange={(e) => setActiveTrans({ seoTitle: e.target.value })}
                    className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-muted">Canonical URL (optional)</label>
                  <input
                    type="text"
                    value={activeTrans.canonicalUrl}
                    onChange={(e) => setActiveTrans({ canonicalUrl: e.target.value })}
                    className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-muted">Meta Description</label>
                <textarea
                  rows={2}
                  value={activeTrans.seoDescription}
                  onChange={(e) => setActiveTrans({ seoDescription: e.target.value })}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Settings, Scheduling & Revisions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border editorial-border bg-ivory-soft p-6 space-y-4">
            <h2 className="font-serif text-xl font-medium text-forest">
              Publishing &amp; Metadata
            </h2>

            <div className="space-y-1">
              <label className="block text-xs text-muted">Content Type</label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "PERSPECTIVE" | "PRACTICAL_NOTE" | "ARTICLE")
                }
                disabled={props.mode === "edit"}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm disabled:opacity-70"
              >
                <option value="PERSPECTIVE">Perspective</option>
                <option value="PRACTICAL_NOTE">Practical Note</option>
                <option value="ARTICLE">Article</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs text-muted">URL Slug</label>
              <input
                type="text"
                placeholder="auto-generated-from-title"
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
                <option value="">Uncategorized</option>
                {props.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {type === "PRACTICAL_NOTE" && (
              <div className="space-y-1">
                <label className="block text-xs text-muted">Legal Topic</label>
                <input
                  type="text"
                  placeholder="e.g., Commercial Contracts"
                  value={legalTopic}
                  onChange={(e) => setLegalTopic(e.target.value)}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs text-muted">Featured Image</label>
              <select
                value={featuredImageId}
                onChange={(e) => setFeaturedImageId(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {props.mediaAssets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.filename}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs text-muted">Read Time (min)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={readTimeMinutes}
                  onChange={(e) => setReadTimeMinutes(Number(e.target.value))}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-muted">Author</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 text-xs text-charcoal">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Mark as Featured</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-charcoal">
                <input
                  type="checkbox"
                  checked={featuredHome}
                  onChange={(e) => setFeaturedHome(e.target.checked)}
                />
                <span>Feature on Homepage</span>
              </label>
            </div>

            {/* Tags */}
            <div className="border-t editorial-border pt-4 space-y-2">
              <p className="text-xs font-medium text-muted">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {props.tags.map((t) => {
                  const active = selectedTags.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTag(t.id)}
                      className={`border px-2.5 py-1 text-[11px] transition-colors ${
                        active
                          ? "border-forest bg-forest text-ivory"
                          : "border-charcoal/20 text-charcoal hover:border-forest"
                      }`}
                    >
                      {t.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule Publication */}
            <div className="border-t editorial-border pt-4 space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <Calendar className="h-3.5 w-3.5 text-gold" />
                <span>Schedule Publication</span>
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full border border-charcoal/20 bg-ivory px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={saving || !scheduledAt}
                onClick={() => saveContent("SCHEDULED")}
                className="w-full border border-forest px-3 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory disabled:opacity-50"
              >
                Schedule
              </button>
            </div>
          </div>

          {/* Revision History */}
          {props.revisions && props.revisions.length > 0 && (
            <div className="border editorial-border bg-ivory-soft p-6 space-y-3">
              <h2 className="font-serif text-xl font-medium text-forest">
                Version History
              </h2>
              <div className="divide-y divide-charcoal/10 max-h-64 overflow-y-auto">
                {props.revisions.map((rev) => (
                  <div key={rev.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <p className="font-medium text-charcoal">{rev.note || "Revision"}</p>
                      <p className="text-[11px] text-muted">
                        {new Date(rev.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreRevision(rev.id)}
                      title="Restore this version"
                      className="inline-flex items-center gap-1 border border-charcoal/20 px-2 py-1 text-[11px] text-forest hover:border-forest"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Restore</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
