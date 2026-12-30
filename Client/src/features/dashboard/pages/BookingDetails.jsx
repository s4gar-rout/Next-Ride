import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import notify from "../../../lib/notify";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiDroplet,
  FiFileText,
  FiInfo,
  FiMapPin,
  FiNavigation,
  FiRefreshCw,
  FiSettings,
  FiStar,
  FiUsers,
} from "react-icons/fi";

import {
  cancelBooking,
  getBookingById,
} from "../../../services/booking.service";
import { getMyReviews, markReviewDismissed } from "../../../services/review.service";
import ReviewModal from "../../reviews/components/ReviewModal";
import {
  formatCurrency,
  formatDisplayDate,
  formatTripType,
} from "../../booking/utils/journeyParams";
import BookingStatusBadge from "../components/BookingStatusBadge";
import CancelBookingModal from "../components/CancelBookingModal";
import {
  formatDateTime,
  getCarDisplayName,
  getCarImageUrl,
  getDriverCharge,
  getFinalAgreedFare,
  isBookingCancellable,
} from "../utils/bookingFormatters";

export default function BookingDetails() {
  const { id } = useParams();

  const [reloadNonce, setReloadNonce] = useState(0);
  const [fetchState, setFetchState] = useState({
    requestKey: "",
    booking: null,
    error: "",
  });

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");
  const [existingReview, setExistingReview] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const cancellingRef = useRef(false);
  const currentKey = `${id || ""}:${reloadNonce}`;

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    Promise.all([
      getBookingById(id, controller.signal),
      getMyReviews(controller.signal).catch(() => []),
    ])
      .then(([result, reviews]) => {
        if (controller.signal.aborted) return;
        const matched = (reviews || []).find(
          (r) => String(r.booking?._id || r.booking) === String(id)
        );
        setExistingReview(matched || null);
        setFetchState({
          requestKey: currentKey,
          booking: result || null,
          error: "",
        });
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }

        setFetchState({
          requestKey: currentKey,
          booking: null,
          error:
            err.response?.data?.message ||
            err.message ||
            "Unable to load booking details.",
        });
      });

    return () => controller.abort();
  }, [id, currentKey]);

  const loading = Boolean(id) && fetchState.requestKey !== currentKey;
  const booking =
    id && fetchState.requestKey === currentKey ? fetchState.booking : null;
  const error = !id
    ? "Invalid booking reference."
    : fetchState.requestKey === currentKey
      ? fetchState.error
      : "";

  const handleOpenCancelModal = () => {
    setCancelError("");
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (cancellingRef.current || !booking?._id) return;

    cancellingRef.current = true;
    setCancelling(true);
    setCancelError("");

    try {
      const updated = await cancelBooking(booking._id);
      setFetchState((previous) => ({
        ...previous,
        booking: updated
          ? { ...previous.booking, ...updated, car: previous.booking?.car }
          : previous.booking,
      }));
      setCancelModalOpen(false);
      setCancelSuccess("Your booking has been cancelled.");
      notify.success("Booking cancelled successfully.");
    } catch (err) {
      const message =
        err.message || "Unable to cancel this booking. Please try again.";
      setCancelError(message);
    } finally {
      cancellingRef.current = false;
      setCancelling(false);
    }
  };

  const car = booking?.car;
  const carName = getCarDisplayName(car);
  const carImage = getCarImageUrl(car);
  const finalAgreedFare = getFinalAgreedFare(booking);
  const driverCharge = getDriverCharge(booking);
  const canCancel = isBookingCancellable(booking?.status);

  return (
    <main className="min-h-screen bg-transparent pb-12 pt-5 text-[var(--nex-text)] sm:pb-16 sm:pt-8 lg:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Link */}
        <Link
          to="/my-bookings"
          className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-focus-ring)]"
        >
          <FiArrowLeft />
          BACK TO MY BOOKINGS
        </Link>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6" aria-label="Loading booking details">
            <div className="h-12 w-64 animate-pulse rounded-xl bg-[var(--nex-surface)]" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="h-72 animate-pulse rounded-2xl bg-[var(--nex-surface)]" />
              <div className="h-72 animate-pulse rounded-2xl bg-[var(--nex-surface)]" />
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && (error || !booking) && (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center">
            <FiAlertCircle className="mx-auto text-3xl text-[var(--nex-error)]" />
            <h1 className="mt-3 text-xl font-bold text-[var(--nex-text)]">
              Booking unavailable
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--nex-text-muted)]">
              {error || "We could not find this booking."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--nex-border)] px-5 text-xs font-bold tracking-wide text-[var(--nex-text)] transition-colors hover:border-[#80AFFF]"
              >
                <FiRefreshCw size={14} />
                RETRY
              </button>
              <Link
                to="/my-bookings"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
              >
                BACK TO MY BOOKINGS
              </Link>
            </div>
          </div>
        )}

        {/* Booking Details Content */}
        {!loading && !error && booking && (
          <>
            {/* Header */}
            <div className="mb-5 flex flex-col justify-between gap-4 sm:mb-6 sm:flex-row sm:items-end">
              <div>
                <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)] sm:text-4xl">
                  {booking.pickupLocation} → {booking.dropLocation}
                </h1>
                <p className="mt-1.5 font-mono text-xs text-[var(--nex-text-muted)]">
                  Booking ID: #{booking._id}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <BookingStatusBadge status={booking.status} />
                {booking.status === "completed" &&
                  (existingReview ? (
                    <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C7A979]/40 bg-[#C7A979]/15 px-4 text-xs font-bold text-[#C7A979]">
                      <FiStar size={14} className="fill-current" />
                      Reviewed {existingReview.rating}/5
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(true)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#80AFFF]/40 bg-[#80AFFF]/15 px-4 text-xs font-bold tracking-wide text-[var(--nex-focus-ring)] transition-colors hover:bg-[#80AFFF]/25"
                    >
                      <FiStar size={14} />
                      RATE &amp; REVIEW
                    </button>
                  ))}
                {canCancel && (
                  <button
                    type="button"
                    onClick={handleOpenCancelModal}
                    disabled={cancelling}
                    className="h-10 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-4 text-xs font-bold tracking-wide text-[var(--nex-badge-danger-text)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    CANCEL BOOKING
                  </button>
                )}
              </div>
            </div>

            {cancelSuccess && (
              <div
                role="status"
                className="mb-6 flex items-center gap-2.5 rounded-xl border border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-success-text)]"
              >
                <FiCheckCircle size={16} className="shrink-0" />
                <span>{cancelSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.4fr_0.9fr]">
              {/* Left Column: Journey + Booking Info */}
              <div className="space-y-5">
                {/* Journey Details */}
                <section className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-lg shadow-black/20">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-focus-ring)]">
                      <FiMapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--nex-focus-ring)]">
                        TRIP SUMMARY
                      </p>
                      <h2 className="text-lg font-bold text-[var(--nex-text)]">
                        Journey Details
                      </h2>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                      <dt className="text-xs text-[var(--nex-text-muted)]">Pickup Location</dt>
                      <dd className="mt-1 font-semibold text-[var(--nex-text)]">
                        {booking.pickupLocation}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                      <dt className="text-xs text-[var(--nex-text-muted)]">Drop Location</dt>
                      <dd className="mt-1 font-semibold text-[var(--nex-text)]">
                        {booking.dropLocation}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Pickup Date &amp; Time
                      </dt>
                      <dd className="mt-1 font-semibold text-[var(--nex-text)]">
                        {formatDateTime(booking.startDate)}
                      </dd>
                    </div>

                    {booking.tripType === "round-trip" && booking.endDate && (
                      <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                        <dt className="text-xs text-[var(--nex-text-muted)]">Return Date</dt>
                        <dd className="mt-1 font-semibold text-[var(--nex-text)]">
                          {formatDisplayDate(booking.endDate)}
                        </dd>
                      </div>
                    )}

                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                      <dt className="text-xs text-[var(--nex-text-muted)]">Trip Type</dt>
                      <dd className="mt-1 font-semibold text-[var(--nex-text)]">
                        {formatTripType(booking.tripType)}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-4">
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Total Kilometres
                      </dt>
                      <dd className="mt-1 flex items-center gap-1.5 font-semibold text-[var(--nex-text)]">
                        <FiNavigation size={14} className="text-[var(--nex-focus-ring)]" />
                        {Number(booking.totalKm).toLocaleString("en-IN")} km
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Booking Details & Fare Breakdown */}
                <section className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-lg shadow-black/20">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-focus-ring)]">
                      <FiFileText size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--nex-focus-ring)]">
                        RESERVATION &amp; FARE
                      </p>
                      <h2 className="text-lg font-bold text-[var(--nex-text)]">
                        Booking Details
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-5 text-sm">
                    <div className="flex flex-wrap justify-between gap-3">
                      <span className="text-[var(--nex-text-muted)]">Booking ID</span>
                      <span className="font-mono text-xs font-semibold text-[var(--nex-text)]">
                        {booking._id}
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-between gap-3">
                      <span className="text-[var(--nex-text-muted)]">
                        Booking Creation Date
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold text-[var(--nex-text)]">
                        <FiCalendar size={14} className="text-[var(--nex-focus-ring)]" />
                        {formatDateTime(booking.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[var(--nex-text-muted)]">Booking Status</span>
                      <BookingStatusBadge status={booking.status} />
                    </div>

                    <div className="flex flex-wrap justify-between gap-3 border-t border-[var(--nex-border)] pt-3">
                      <span className="text-[var(--nex-text-muted)]">
                        Estimated Fare (
                        {formatCurrency(booking.pricePerKm)}/km)
                      </span>
                      <span className="font-bold text-[var(--nex-text)]">
                        {formatCurrency(booking.totalPrice)}
                      </span>
                    </div>

                    {finalAgreedFare !== null && (
                      <div className="flex flex-wrap justify-between gap-3">
                        <span className="text-[var(--nex-text-muted)]">Final Agreed Fare</span>
                        <span className="text-base font-extrabold text-[var(--nex-text)]">
                          {formatCurrency(finalAgreedFare)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-[var(--nex-border)] pt-3">
                      <p className="text-xs text-[var(--nex-text-muted)]">
                        Special Instructions
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[var(--nex-text-muted)]">
                        {booking.specialInstructions?.trim()
                          ? booking.specialInstructions
                          : "No special instructions provided."}
                      </p>
                    </div>
                  </div>

                  {/* Additional Charges */}
                  <div className="mt-5 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--nex-focus-ring)]">
                      Additional Charges
                    </h3>

                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[var(--nex-text-muted)]">
                          Toll tax &amp; parking
                        </span>
                        <span className="text-right font-semibold text-[var(--nex-text)]">
                          Payable by customer at actual cost
                        </span>
                      </div>

                      {driverCharge !== null && (
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-[var(--nex-text-muted)]">Driver charge</span>
                          <span className="font-semibold text-[var(--nex-text)]">
                            {driverCharge === 0
                              ? "Included"
                              : formatCurrency(driverCharge)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-start gap-2 border-t border-[var(--nex-border)] pt-3 text-[11px] leading-5 text-[var(--nex-text-muted)]">
                      <FiInfo size={14} className="mt-0.5 shrink-0 text-[var(--nex-focus-ring)]" />
                      <span>
                        Toll tax and parking charges are not included in the
                        estimated fare and are payable directly at actual cost.
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Vehicle Details */}
              <aside className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-lg shadow-black/20">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--nex-focus-ring)]">
                  CHAUFFEUR VEHICLE
                </p>
                <h2 className="mt-1 text-lg font-bold text-[var(--nex-text)]">
                  Vehicle Details
                </h2>

                <div className="mt-4 overflow-hidden rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]">
                  {carImage ? (
                    <img
                      src={carImage}
                      alt={carName}
                      className="h-48 w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center text-xs text-[var(--nex-text-muted)]">
                      Image unavailable
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  {car?.category && (
                    <span className="inline-block rounded-full border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--nex-text)]">
                      {car.category}
                    </span>
                  )}

                  <h3 className="mt-2.5 text-xl font-bold text-[var(--nex-text)]">
                    {carName}
                  </h3>

                  {car?.registrationNumber && (
                    <p className="mt-1 font-mono text-xs text-[var(--nex-text-muted)]">
                      Reg. No: {car.registrationNumber}
                    </p>
                  )}
                </div>

                {car && (
                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--nex-border)] pt-4 text-xs text-[var(--nex-text-muted)]">
                    <div className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/60 p-2.5">
                      <FiUsers className="mb-1 text-[var(--nex-focus-ring)]" />
                      <p className="text-[10px] text-[var(--nex-text-muted)]">Seats</p>
                      <p className="font-semibold text-[var(--nex-text)]">
                        {car.seatingCapacity || "—"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/60 p-2.5">
                      <FiDroplet className="mb-1 text-[var(--nex-focus-ring)]" />
                      <p className="text-[10px] text-[var(--nex-text-muted)]">Fuel</p>
                      <p className="font-semibold text-[var(--nex-text)]">
                        {car.fuelType || "—"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/60 p-2.5">
                      <FiSettings className="mb-1 text-[var(--nex-focus-ring)]" />
                      <p className="text-[10px] text-[var(--nex-text-muted)]">Gearbox</p>
                      <p className="font-semibold text-[var(--nex-text)]">
                        {car.transmission || "—"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-6 border-t border-[var(--nex-border)] pt-5">
                  <Link
                    to="/my-bookings"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold tracking-wide text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)]"
                  >
                    <FiArrowLeft size={14} />
                    BACK TO MY BOOKINGS
                  </Link>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      <CancelBookingModal
        isOpen={cancelModalOpen}
        bookingId={booking?._id}
        cancelling={cancelling}
        error={cancelError}
        onClose={() => {
          if (!cancelling) setCancelModalOpen(false);
        }}
        onConfirm={handleConfirmCancel}
      />

      <ReviewModal
        isOpen={reviewModalOpen}
        booking={booking}
        onClose={() => setReviewModalOpen(false)}
        onDismissLater={(bId) => {
          markReviewDismissed(bId);
          setReviewModalOpen(false);
        }}
        onSubmitted={(createdReview) => {
          if (booking?._id) markReviewDismissed(booking._id);
          if (createdReview) setExistingReview(createdReview);
        }}
      />
    </main>
  );
}
