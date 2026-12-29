import { useEffect, useId, useRef } from "react";
import { FiAlertTriangle, FiX } from "react-icons/fi";
import Loader from "./Loader";

export default function ConfirmModal({
  isOpen,
  title,
  description,
  subtitle = "",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel = "Processing...",
  variant = "danger",
  loading = false,
  error = "",
  onClose,
  onConfirm,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    cancelBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const isDanger = variant === "danger";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06132F]/60 px-4 py-6 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--nex-border,rgba(8,32,82,0.12))] bg-[var(--nex-surface,#ffffff)] p-6 text-[var(--nex-text,#082052)] shadow-2xl shadow-black/30">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isDanger
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-[#082052]/15 bg-[#F8F0E5] text-[#082052]"
              }`}
            >
              <FiAlertTriangle size={20} />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-lg font-extrabold tracking-tight"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 font-mono text-[11px] text-[var(--nex-text-muted,rgba(8,32,82,0.6))]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nex-border,rgba(8,32,82,0.12))] text-[var(--nex-text-muted,rgba(8,32,82,0.6))] transition-colors hover:bg-[var(--nex-hover-bg,rgba(8,32,82,0.06))] hover:text-[var(--nex-text,#082052)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiX size={16} />
          </button>
        </div>

        <p
          id={descriptionId}
          className="mt-4 text-sm leading-6 text-[var(--nex-text-muted,rgba(8,32,82,0.72))]"
        >
          {description}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-11 rounded-xl border border-[var(--nex-border,rgba(8,32,82,0.16))] px-5 text-xs font-bold tracking-wide text-[var(--nex-text,#082052)] transition-colors hover:bg-[var(--nex-hover-bg,#F8F0E5)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!loading) onConfirm();
            }}
            disabled={loading}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-xs font-extrabold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isDanger
                ? "bg-rose-600 text-white hover:bg-rose-700"
                : "bg-[#082052] text-[#F8F0E5] hover:bg-[#164DA0]"
            }`}
          >
            {loading && <Loader size="small" label="" />}
            <span>{loading ? loadingLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
