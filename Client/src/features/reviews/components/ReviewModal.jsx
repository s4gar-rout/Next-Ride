import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiCheckCircle, FiStar, FiX } from "react-icons/fi";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import {
  REVIEW_EXPERIENCE_TAGS,
  submitReview,
} from "../../../services/review.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export default function ReviewModal({
  isOpen,
  booking,
  onClose,
  onDismissLater,
  onSubmitted,
}) {
  const prefersReduced = useReducedMotion();
  const [formState, setFormState] = useState({
    sessionKey: "",
    rating: 0,
    hoverRating: 0,
    selectedTags: [],
    comment: "",
    error: "",
    submitted: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const activeSessionKey = isOpen ? String(booking?._id || "open") : "";
  if (isOpen && formState.sessionKey !== activeSessionKey) {
    setFormState({
      sessionKey: activeSessionKey,
      rating: 0,
      hoverRating: 0,
      selectedTags: [],
      comment: "",
      error: "",
      submitted: false,
    });
  }

  const { rating, hoverRating, selectedTags, comment, error, submitted } =
    formState;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        if (onDismissLater && !submitted) onDismissLater(booking?._id);
        else onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, submitting, submitted, booking?._id, onClose, onDismissLater]);

  const toggleTag = (tag) => {
    setFormState((prev) => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tag)
        ? prev.selectedTags.filter((item) => item !== tag)
        : [...prev.selectedTags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !booking?._id) return;

    if (rating < 1 || rating > 5) {
      setFormState((prev) => ({
        ...prev,
        error: "Please select a star rating between 1 and 5.",
      }));
      return;
    }

    setSubmitting(true);
    setFormState((prev) => ({ ...prev, error: "" }));

    try {
      const created = await submitReview({
        bookingId: booking._id,
        rating,
        tags: selectedTags,
        comment: comment.trim(),
      });
      setFormState((prev) => ({ ...prev, submitted: true }));
      notify.success("Thank you for rating your ride!");
      onSubmitted?.(created);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to submit your review right now.";
      setFormState((prev) => ({ ...prev, error: msg }));
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;
  const carTitle = booking?.car
    ? `${booking.car.brand || ""} ${booking.car.model || ""}`.trim()
    : "Your NEXTRIDE Vehicle";

  return (
    <AnimatePresence>
      {isOpen && booking && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            if (submitting) return;
            if (onDismissLater && !submitted) onDismissLater(booking._id);
            else onClose?.();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 text-[var(--nex-text)] shadow-2xl sm:p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--nex-border)] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
                  RIDE COMPLETED
                </p>
                <h2
                  id="review-modal-title"
                  className="mt-1 text-xl font-extrabold tracking-tight"
                >
                  How was your journey?
                </h2>
                <p className="mt-1 text-xs text-[var(--nex-text-muted)]">
                  {carTitle}
                  {booking.startDate ? ` · ${formatDisplayDate(booking.startDate)}` : ""}
                </p>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  if (onDismissLater && !submitted) onDismissLater(booking._id);
                  else onClose?.();
                }}
                aria-label="Close review modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] text-[var(--nex-text-muted)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-text)] disabled:opacity-50"
              >
                <FiX size={17} />
              </button>
            </div>

            {submitted ? (
              <div className="py-6 text-center">
                <FiCheckCircle size={42} className="mx-auto text-emerald-500" />
                <h3 className="mt-3 text-lg font-extrabold">
                  Thank you for your feedback!
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[var(--nex-text-muted)]">
                  Your {rating}-star review has been recorded and helps us keep
                  NEXTRIDES journeys exceptional.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
                >
                  DONE
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                {/* Interactive 1-5 Star Rating */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Rate your experience *
                    </span>
                    {activeStar > 0 && (
                      <span className="text-xs font-bold text-[#C7A979]">
                        {RATING_LABELS[activeStar]} ({activeStar}/5)
                      </span>
                    )}
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    className="mt-2.5 flex items-center gap-2"
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const filled = star <= activeStar;
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                          onMouseEnter={() =>
                            setFormState((prev) => ({ ...prev, hoverRating: star }))
                          }
                          onMouseLeave={() =>
                            setFormState((prev) => ({ ...prev, hoverRating: 0 }))
                          }
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              rating: star,
                              error: "",
                            }))
                          }
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
                            filled
                              ? "border-[#C7A979]/60 bg-[#C7A979]/15 text-[#F59E0B] scale-105"
                              : "border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-text-muted)] hover:border-[#80AFFF]/50"
                          }`}
                        >
                          <FiStar
                            size={20}
                            className={filled ? "fill-current" : ""}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Experience Tags */}
                <div>
                  <p className="mb-2 text-xs font-semibold">
                    What went well?{" "}
                    <span className="font-normal text-[var(--nex-text-muted)]">
                      (Optional)
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {REVIEW_EXPERIENCE_TAGS.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleTag(tag)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? "border-[#2868C7] bg-[#2868C7] text-white"
                              : "border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-text-muted)] hover:border-[#80AFFF]/50 hover:text-[var(--nex-text)]"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Written Review */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="ride-review-comment"
                      className="text-xs font-semibold"
                    >
                      Write a review{" "}
                      <span className="font-normal text-[var(--nex-text-muted)]">
                        (Optional)
                      </span>
                    </label>
                    <span className="text-[11px] text-[var(--nex-text-muted)]">
                      {comment.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="ride-review-comment"
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, comment: e.target.value }))
                    }
                    placeholder="Share your experience with our chauffeur and vehicle..."
                    className="w-full rounded-xl border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-3.5 py-2.5 text-sm text-[var(--nex-text)] placeholder:text-[var(--nex-text-muted)]/60 focus:border-[var(--nex-focus-ring)] focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--nex-badge-danger-text)]"
                  >
                    <FiAlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      if (onDismissLater) onDismissLater(booking._id);
                      else onClose?.();
                    }}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold tracking-wide text-[var(--nex-text-muted)] transition-colors hover:bg-[var(--nex-hover-bg)] hover:text-[var(--nex-text)] disabled:opacity-50"
                  >
                    Review Later
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting && <Loader size="small" label="" />}
                    <span>{submitting ? "SUBMITTING..." : "SUBMIT REVIEW"}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
