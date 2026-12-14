export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PUBLISHED: "bg-emerald-950/10 text-emerald-900 border-emerald-900/25",
    DRAFT: "bg-amber-950/10 text-amber-900 border-amber-900/25",
    SCHEDULED: "bg-sky-950/10 text-sky-900 border-sky-900/25",
    ARCHIVED: "bg-stone-200 text-stone-700 border-stone-300",
    NEW: "bg-burgundy/10 text-burgundy border-burgundy/30",
    CONTACTED: "bg-amber-950/10 text-amber-900 border-amber-900/25",
    COMPLETED: "bg-emerald-950/10 text-emerald-900 border-emerald-900/25",
    CANCELLED: "bg-stone-200 text-stone-700 border-stone-300",
    PUBLIC: "bg-emerald-950/10 text-emerald-900 border-emerald-900/25",
    PRIVATE: "bg-burgundy/10 text-burgundy border-burgundy/30",
  };

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${
        styles[status] || "bg-stone-100 text-stone-700 border-stone-300"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
