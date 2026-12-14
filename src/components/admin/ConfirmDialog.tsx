"use client";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md border border-charcoal/15 bg-ivory p-6 shadow-xl space-y-4">
        <h3 className="font-serif text-2xl font-medium text-forest">{title}</h3>
        <p className="text-sm leading-relaxed text-charcoal/80">{message}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="border border-charcoal/20 px-4 py-2 text-xs font-medium uppercase tracking-wider text-charcoal hover:bg-charcoal/5"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-medium uppercase tracking-wider text-ivory ${
              destructive
                ? "bg-burgundy hover:bg-burgundy/90"
                : "bg-forest hover:bg-forest-deep"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
