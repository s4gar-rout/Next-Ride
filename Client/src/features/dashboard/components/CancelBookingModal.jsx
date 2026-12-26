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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06132F]/80 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-booking-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#082052] p-6 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/15 text-red-300">
              <FiAlertTriangle size={20} />
            </div>
            <div>
              <h2
                id="cancel-booking-title"
                className="text-lg font-bold text-white"
              >
                Cancel booking?
              </h2>
              {bookingId && (
                <p className="mt-0.5 font-mono text-[11px] text-white/55">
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
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <FiX size={16} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-white/75">
          Are you sure you want to cancel this booking? This action cannot be
          undone.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-200"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            className="h-11 rounded-xl border border-white/20 px-5 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-white/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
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
