import { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronsRight } from "react-icons/fi";
import Loader from "./Loader";

const KNOB_SIZE = 44;
const TRACK_PADDING = 4;
const TRIGGER_THRESHOLD = 0.84;

export default function SlideToConfirmButton({
  onConfirm,
  submitting = false,
  confirmed = false,
  disabled = false,
  idleLabel = "Slide to Confirm Booking",
  submittingLabel = "Confirming Booking...",
  successLabel = "Booking Successful",
  className = "",
}) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const triggeredRef = useRef(false);
  const prevSubmittingRef = useRef(submitting);

  const [dragX, setDragX] = useState(0);
  const [maxOffset, setMaxOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const locked = disabled || submitting || confirmed;

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      const available = Math.max(
        0,
        trackRef.current.clientWidth - KNOB_SIZE - TRACK_PADDING * 2
      );
      setMaxOffset(available);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Reset slider cleanly if submission finished without confirmation (e.g. API error)
  useEffect(() => {
    if (prevSubmittingRef.current && !submitting && !confirmed) {
      triggeredRef.current = false;
      draggingRef.current = false;
      void Promise.resolve().then(() => {
        setIsDragging(false);
        setDragX(0);
      });
    }
    prevSubmittingRef.current = submitting;
  }, [submitting, confirmed]);

  const triggerConfirm = () => {
    if (triggeredRef.current || locked) return;
    triggeredRef.current = true;
    draggingRef.current = false;
    setIsDragging(false);
    setDragX(maxOffset);
    onConfirm?.();
  };

  const handlePointerDown = (e) => {
    if (locked || maxOffset <= 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.clientX;
    startOffsetRef.current = dragX;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current || locked) return;
    const delta = e.clientX - startXRef.current;
    const nextX = Math.min(maxOffset, Math.max(0, startOffsetRef.current + delta));
    setDragX(nextX);

    if (maxOffset > 0 && nextX / maxOffset >= TRIGGER_THRESHOLD) {
      triggerConfirm();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    if (maxOffset > 0 && dragX / maxOffset >= TRIGGER_THRESHOLD) {
      triggerConfirm();
    } else if (!triggeredRef.current) {
      setDragX(0);
    }
  };

  const handleKeyDown = (e) => {
    if (locked) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerConfirm();
    }
  };

  const currentX = confirmed || submitting ? maxOffset : dragX;
  const progress = maxOffset > 0 ? currentX / maxOffset : 0;

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={locked ? -1 : 0}
      aria-label={
        confirmed
          ? successLabel
          : submitting
            ? submittingLabel
            : `${idleLabel}. Press Enter or slide right to confirm.`
      }
      aria-disabled={locked}
      onKeyDown={handleKeyDown}
      className={`relative flex h-[52px] w-full select-none items-center overflow-hidden rounded-xl border transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
        confirmed
          ? "border-emerald-500 bg-emerald-600 text-white"
          : "border-[var(--nex-border)] bg-[var(--nex-btn-bg)]/12 text-[var(--nex-text)]"
      } ${className}`}
    >
      {/* Progressive fill track */}
      {!confirmed && (
        <div
          aria-hidden="true"
          style={{
            width: `${currentX + KNOB_SIZE + TRACK_PADDING * 2}px`,
            transition: isDragging ? "none" : "width 240ms ease-out",
          }}
          className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-[var(--nex-btn-bg)]/22"
        />
      )}

      {/* Center Status Label */}
      <div className="pointer-events-none relative z-10 flex w-full items-center justify-center px-14 text-center">
        {confirmed ? (
          <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-white sm:text-sm">
            <FiCheck size={16} strokeWidth={2.8} />
            {successLabel}
          </span>
        ) : submitting ? (
          <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] text-[var(--nex-text)]">
            <Loader size="small" label="" />
            {submittingLabel}
          </span>
        ) : (
          <span
            style={{ opacity: Math.max(0.15, 1 - progress * 1.15) }}
            className="truncate text-xs font-extrabold uppercase tracking-[0.08em] text-[var(--nex-text)] transition-opacity duration-150"
          >
            {idleLabel}
          </span>
        )}
      </div>

      {/* Draggable Slider Knob */}
      {!confirmed && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            width: `${KNOB_SIZE}px`,
            height: `${KNOB_SIZE}px`,
            transform: `translate3d(${currentX}px, 0, 0)`,
            transition: isDragging ? "none" : "transform 240ms ease-out",
            touchAction: "none",
          }}
          className={`absolute left-1 z-20 flex items-center justify-center rounded-lg bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)] shadow-sm ${
            locked ? "cursor-default" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {submitting ? (
            <Loader size="small" label="" />
          ) : (
            <FiChevronsRight size={18} />
          )}
        </div>
      )}
    </div>
  );
}
