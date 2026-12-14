"use client";

import { useState } from "react";
import { Upload, Search, Trash2, Copy, RefreshCw, Loader2 } from "lucide-react";

export interface MediaRow {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  altTextEn: string;
  altTextAm: string;
  description: string;
}

export function MediaLibraryClient({
  initialAssets,
  canDelete,
}: {
  initialAssets: MediaRow[];
  canDelete: boolean;
}) {
  const [assets, setAssets] = useState<MediaRow[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("General");
  const [altTextEn, setAltTextEn] = useState("");
  const [altTextAm, setAltTextAm] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage("");

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("altTextEn", altTextEn);
    fd.append("altTextAm", altTextAm);

    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const data = (await res.json().catch(() => null)) as {
      asset?: MediaRow;
      error?: string;
    } | null;

    if (res.ok && data?.asset) {
      setAssets((prev) => [data.asset!, ...prev]);
      setAltTextEn("");
      setAltTextAm("");
      setMessage(`Uploaded ${data.asset.filename}.`);
    } else {
      setMessage(data?.error || "Upload failed.");
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleReplace = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/media/${id}`, { method: "PATCH", body: fd });
    const data = (await res.json().catch(() => null)) as { asset?: MediaRow } | null;
    if (res.ok && data?.asset) {
      setAssets((prev) => prev.map((a) => (a.id === id ? data.asset! : a)));
      setMessage("Image replaced.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filtered = assets.filter(
    (a) =>
      !search ||
      a.filename.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase()) ||
      a.altTextEn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="border-b editorial-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-muted">
          Upload, replace, and manage reusable JPG, PNG, and WebP images (max 5MB).
        </p>
      </div>

      {/* Upload Box */}
      <div className="border editorial-border bg-ivory-soft p-6 space-y-4">
        <h2 className="font-serif text-xl font-medium text-forest">Upload New Image</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Category (e.g., Editorial, Portrait)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Alt Text (English)"
            value={altTextEn}
            onChange={(e) => setAltTextEn(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Alt Text (Amharic)"
            value={altTextAm}
            onChange={(e) => setAltTextAm(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 bg-forest px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4 text-gold-light" />
          )}
          <span>{uploading ? "Uploading..." : "Select Image to Upload"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
        {message && <p className="text-xs text-forest font-medium">{message}</p>}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder="Search media by filename, category, or alt text..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-charcoal/20 bg-ivory-soft pl-9 pr-4 py-2.5 text-sm"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="border editorial-border bg-ivory-soft flex flex-col justify-between"
          >
            <div>
              <div className="aspect-16/10 w-full overflow-hidden border-b editorial-border bg-ivory">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.altTextEn || asset.filename}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <p className="text-sm font-medium text-forest truncate">{asset.filename}</p>
                <p className="text-xs text-muted">
                  {asset.category} • {(asset.sizeBytes / 1024).toFixed(0)} KB
                </p>
                {asset.altTextEn && (
                  <p className="text-xs text-charcoal/75 line-clamp-2">{asset.altTextEn}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t editorial-border px-4 py-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(asset.url);
                  setMessage(`Copied ${asset.url}`);
                }}
                className="inline-flex items-center gap-1 text-forest hover:text-gold"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </button>

              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1 text-charcoal/80 hover:text-forest">
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleReplace(asset.id, e)}
                    className="hidden"
                  />
                </label>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="text-charcoal/60 hover:text-burgundy"
                    title="Delete asset"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
