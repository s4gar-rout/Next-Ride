import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiMapPin,
  FiNavigation,
  FiRefreshCw,
  FiStar,
} from "react-icons/fi";

import { getMyBookings } from "../../../services/booking.service";
import { getMyReviews, markReviewDismissed } from "../../../services/review.service";
import ReviewModal from "../../reviews/components/ReviewModal";
import {
  formatCurrency,
  formatDisplayDate,
  formatTripType,
} from "../../booking/utils/journeyParams";
import BookingStatusBadge from "../components/BookingStatusBadge";
import {
  getCarDisplayName,
  getCarImageUrl,
  getFinalAgreedFare,
} from "../utils/bookingFormatters";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "rejected", label: "Rejected" },
];

function BookingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="h-36 w-full animate-pulse rounded-xl bg-[var(--nex-input-bg)] sm:h-32 sm:w-48" />
        <div className="flex flex-1 flex-col justify-between space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-[var(--nex-border)]" />
              <div className="h-5 w-44 animate-pulse rounded bg-[var(--nex-border)]" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-[var(--nex-border)]" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="h-10 animate-pulse rounded-lg bg-[var(--nex-input-bg)]" />
            <div className="h-10 animate-pulse rounded-lg bg-[var(--nex-input-bg)]" />
            <div className="h-10 animate-pulse rounded-lg bg-[var(--nex-input-bg)]" />
            <div className="h-10 animate-pulse rounded-lg bg-[var(--nex-input-bg)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [reviewsByBooking, setReviewsByBooking] = useState({});
  const [reviewTargetBooking, setReviewTargetBooking] = useState(null);
  const [fetchState, setFetchState] = useState({
    requestKey: "",
    bookings: [],
    pagination: null,
    error: "",
  });

  const currentKey = `${statusFilter}:${page}:${reloadNonce}`;

  useEffect(() => {
    const controller = new AbortController();
    const params = {
      page,
      limit: 10,
      ...(statusFilter !== "all" && { status: statusFilter }),
    };

    Promise.all([
      getMyBookings(params, controller.signal),
      getMyReviews(controller.signal).catch(() => []),
    ])
      .then(([data, reviews]) => {
        if (controller.signal.aborted) return;

        const list = Array.isArray(data?.bookings) ? data.bookings : [];
        const sortedNewestFirst = [...list].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        const reviewMap = {};
        for (const rev of reviews || []) {
          const bId = String(rev.booking?._id || rev.booking);
          reviewMap[bId] = rev;
        }
        setReviewsByBooking(reviewMap);

        setFetchState({
          requestKey: currentKey,
          bookings: sortedNewestFirst,
          pagination: data?.pagination || null,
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
          bookings: [],
          pagination: null,
          error:
            err.response?.data?.message ||
            err.message ||
            "Unable to load your bookings right now.",
        });
      });

    return () => controller.abort();
  }, [currentKey, page, statusFilter]);

  const loading = fetchState.requestKey !== currentKey;
  const bookings = loading ? [] : fetchState.bookings;
  const pagination = loading ? null : fetchState.pagination;
  const error = loading ? "" : fetchState.error;

  const handleFilterChange = (nextStatus) => {
    if (nextStatus === statusFilter) return;
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleRetry = () => {
    setReloadNonce((n) => n + 1);
  };

  return (
    <main className="min-h-screen bg-transparent pb-12 pt-5 text-[var(--nex-text)] sm:pb-16 sm:pt-8 lg:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Filters & Primary Action */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Filter bookings by status"
            className="flex flex-wrap gap-2"
          >
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(filter.key)}
                  className={`h-10 rounded-xl border px-4 text-xs font-bold tracking-wide transition-colors ${
                    active
                      ? "border-[var(--nex-btn-bg)] bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)]"
                      : "border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text-muted)] hover:border-[#80AFFF]/50 hover:text-[var(--nex-text)]"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <Link
            to="/cars"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] sm:h-11"
          >
            BOOK A RIDE
            <FiArrowRight size={15} />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-4" aria-label="Loading bookings">
            <BookingCardSkeleton />
            <BookingCardSkeleton />
            <BookingCardSkeleton />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-400/30 bg-[var(--nex-surface)] p-8 text-center">
            <FiAlertCircle className="mx-auto text-3xl text-[var(--nex-error)]" />
            <h2 className="mt-3 text-lg font-bold text-[var(--nex-text)]">
              Could not load bookings
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--nex-text-muted)]">
              {error}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
            >
              <FiRefreshCw size={14} />
              RETRY
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-10 text-center">
            <FiCalendar className="mx-auto text-3xl text-[var(--nex-focus-ring)]" />
            <h2 className="mt-4 text-xl font-bold text-[var(--nex-text)]">
              {statusFilter === "all"
                ? "No bookings yet"
                : `No ${statusFilter} bookings`}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--nex-text-muted)]">
              {statusFilter === "all"
                ? "When you book a chauffeur-driven vehicle with NEXTRIDE, your trip details will appear here."
                : "You don't have any bookings matching this status filter."}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {statusFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => handleFilterChange("all")}
                  className="inline-flex h-11 items-center rounded-xl border border-[var(--nex-border)] px-5 text-xs font-bold tracking-wide text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)]"
                >
                  VIEW ALL BOOKINGS
                </button>
              )}

              <Link
                to="/cars"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
              >
                EXPLORE OUR FLEET
                <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}

        {/* Bookings List */}
        {!loading && !error && bookings.length > 0 && (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const carName = getCarDisplayName(booking.car);
              const carImage = getCarImageUrl(booking.car);
              const finalAgreedFare = getFinalAgreedFare(booking);
              const displayedFare =
                finalAgreedFare !== null ? finalAgreedFare : booking.totalPrice;
              const fareLabel =
                finalAgreedFare !== null ? "Final Agreed Fare" : "Estimated Fare";

              return (
                <article
                  key={booking._id}
                  className="group overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-lg shadow-black/20 transition-colors hover:border-[var(--nex-border)]"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                    {/* Vehicle Image */}
                    <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] sm:h-40 lg:h-36 lg:w-52">
                      {carImage ? (
                        <img
                          src={carImage}
                          alt={carName}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[var(--nex-text-muted)]">
                          Image unavailable
                        </div>
                      )}
                    </div>

                    {/* Booking Summary */}
                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-[11px] text-[var(--nex-text-muted)]">
                            Booking ID: #{booking._id}
                          </p>
                          <h2 className="mt-1 text-lg font-bold text-[var(--nex-text)]">
                            {carName}
                          </h2>
                        </div>

                        <BookingStatusBadge status={booking.status} />
                      </div>

                      {/* Route & Journey Metadata */}
                      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/70 p-3.5 text-xs sm:grid-cols-2 xl:grid-cols-4">
                        <div className="flex items-start gap-2">
                          <FiMapPin
                            size={14}
                            className="mt-0.5 shrink-0 text-[var(--nex-focus-ring)]"
                          />
                          <div className="min-w-0">
                            <p className="text-[var(--nex-text-muted)]">Route</p>
                            <p className="truncate font-semibold text-[var(--nex-text)]">
                              {booking.pickupLocation} → {booking.dropLocation}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <FiCalendar
                            size={14}
                            className="mt-0.5 shrink-0 text-[var(--nex-focus-ring)]"
                          />
                          <div>
                            <p className="text-[var(--nex-text-muted)]">Journey Date</p>
                            <p className="font-semibold text-[var(--nex-text)]">
                              {formatDisplayDate(booking.startDate)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <FiNavigation
                            size={14}
                            className="mt-0.5 shrink-0 text-[var(--nex-focus-ring)]"
                          />
                          <div>
                            <p className="text-[var(--nex-text-muted)]">Trip &amp; Distance</p>
                            <p className="font-semibold text-[var(--nex-text)]">
                              {formatTripType(booking.tripType)} ·{" "}
                              {Number(booking.totalKm).toLocaleString("en-IN")}{" "}
                              km
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[var(--nex-text-muted)]">{fareLabel}</p>
                          <p className="text-sm font-bold text-[var(--nex-text)]">
                            {formatCurrency(displayedFare)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-[var(--nex-text-muted)]">
                          Booked on {formatDisplayDate(booking.createdAt)}
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {booking.status === "completed" &&
                            (reviewsByBooking[booking._id] ? (
                              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C7A979]/40 bg-[#C7A979]/15 px-3.5 text-xs font-bold text-[#C7A979]">
                                <FiStar size={13} className="fill-current" />
                                Rated {reviewsByBooking[booking._id].rating}/5
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setReviewTargetBooking(booking)}
                                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#80AFFF]/40 bg-[#80AFFF]/10 px-3.5 text-xs font-bold tracking-wide text-[var(--nex-focus-ring)] transition-colors hover:bg-[#80AFFF]/20"
                              >
                                <FiStar size={13} />
                                RATE &amp; REVIEW
                              </button>
                            ))}

                          <Link
                            to={`/my-bookings/${booking._id}`}
                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-4 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
                          >
                            VIEW DETAILS
                            <FiArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 pt-4">
                <p className="text-xs text-[var(--nex-text-muted)]">
                  Page {pagination.currentPage} of {pagination.totalPages} (
                  {pagination.totalBookings} total)
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-10 rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-10 rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ReviewModal
        isOpen={Boolean(reviewTargetBooking)}
        booking={reviewTargetBooking}
        onClose={() => setReviewTargetBooking(null)}
        onDismissLater={(bId) => {
          markReviewDismissed(bId);
          setReviewTargetBooking(null);
        }}
        onSubmitted={(createdReview) => {
          if (reviewTargetBooking?._id && createdReview) {
            markReviewDismissed(reviewTargetBooking._id);
            setReviewsByBooking((prev) => ({
              ...prev,
              [reviewTargetBooking._id]: createdReview,
            }));
          }
        }}
      />
    </main>
  );
}
