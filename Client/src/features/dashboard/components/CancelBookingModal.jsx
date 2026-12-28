import { useEffect } from "react";
import { FiAlertTriangle, FiX } from "react-icons/fi";

export default function CancelBookingModal({
  isOpen,
  bookingId,
  cancelling = false,
  error = "",
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !cancelling) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, cancelling, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--nex-surface-elevated)] px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-booking-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] text-[var(--nex-badge-danger-text)]">
              <FiAlertTriangle size={20} />
            </div>
            <div>
              <h2
                id="cancel-booking-title"
                className="text-lg font-bold text-[var(--nex-text)]"
              >
                Cancel booking?
              </h2>
              {bookingId && (
                <p className="mt-0.5 font-mono text-[11px] text-[var(--nex-text-muted)]">
                  #{bookingId}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nex-border)] text-[var(--nex-text-muted)] transition-colors hover:bg-[var(--nex-hover-bg)] hover:text-[var(--nex-text)] disabled:opacity-40"
          >
            <FiX size={16} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-[var(--nex-text-muted)]">
          Are you sure you want to cancel this booking? This action cannot be
          undone.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-danger-text)]"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            className="h-11 rounded-xl border border-[var(--nex-border)] px-5 text-xs font-bold tracking-wide text-[var(--nex-text)] transition-colors hover:border-[var(--nex-focus-ring)] hover:bg-[var(--nex-hover-bg)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            KEEP BOOKING
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={cancelling}
            className="h-11 rounded-xl bg-red-500 px-5 text-xs font-extrabold tracking-wide text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelling ? "CANCELLING..." : "YES, CANCEL BOOKING"}
          </button>
        </div>
      </div>
    </div>
  );
}
