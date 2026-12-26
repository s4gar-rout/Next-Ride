import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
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
  FiUsers,
} from "react-icons/fi";

import {
  cancelBooking,
  getBookingById,
} from "../../../services/booking.service";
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

  const cancellingRef = useRef(false);
  const currentKey = `${id || ""}:${reloadNonce}`;

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    getBookingById(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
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
      toast.success("Booking cancelled successfully.");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to cancel this booking. Please try again.";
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
    <main className="min-h-screen bg-[#06132F] pb-20 pt-28 text-[#F8F0E5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Link */}
        <Link
          to="/my-bookings"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/65 transition-colors hover:text-[#80AFFF]"
        >
          <FiArrowLeft />
          BACK TO MY BOOKINGS
        </Link>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6" aria-label="Loading booking details">
            <div className="h-12 w-64 animate-pulse rounded-xl bg-[#082052]" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="h-72 animate-pulse rounded-2xl bg-[#082052]" />
              <div className="h-72 animate-pulse rounded-2xl bg-[#082052]" />
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && (error || !booking) && (
          <div className="rounded-2xl border border-white/12 bg-[#082052] p-8 text-center">
            <FiAlertCircle className="mx-auto text-3xl text-red-300" />
            <h1 className="mt-3 text-xl font-bold text-white">
              Booking unavailable
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/65">
              {error || "We could not find this booking."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 px-5 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-[#80AFFF]"
              >
                <FiRefreshCw size={14} />
                RETRY
              </button>
              <Link
                to="/my-bookings"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#F8F0E5] px-5 text-xs font-extrabold tracking-wide text-[#082052] transition-colors hover:bg-white"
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
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-[#80AFFF]">
                  NEXTRIDE · BOOKING DETAILS
                </p>
                <h1 className="text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                  {booking.pickupLocation} → {booking.dropLocation}
                </h1>
                <p className="mt-2 font-mono text-xs text-white/60">
                  Booking ID: #{booking._id}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <BookingStatusBadge status={booking.status} />
                {canCancel && (
                  <button
                    type="button"
                    onClick={handleOpenCancelModal}
                    disabled={cancelling}
                    className="h-10 rounded-xl border border-red-400/40 bg-red-500/15 px-4 text-xs font-bold tracking-wide text-red-200 transition-colors hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    CANCEL BOOKING
                  </button>
                )}
              </div>
            </div>

            {cancelSuccess && (
              <div
                role="status"
                className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200"
              >
                <FiCheckCircle size={16} className="shrink-0" />
                <span>{cancelSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.4fr_0.9fr]">
              {/* Left Column: Journey + Booking Info */}
              <div className="space-y-6">
                {/* Journey Details */}
                <section className="rounded-2xl border border-white/12 bg-[#082052] p-6 shadow-lg shadow-black/20">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/25 bg-[#06132F] text-[#80AFFF]">
                      <FiMapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[#80AFFF]">
                        TRIP SUMMARY
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        Journey Details
                      </h2>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                      <dt className="text-xs text-white/55">Pickup Location</dt>
                      <dd className="mt-1 font-semibold text-white">
                        {booking.pickupLocation}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                      <dt className="text-xs text-white/55">Drop Location</dt>
                      <dd className="mt-1 font-semibold text-white">
                        {booking.dropLocation}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                      <dt className="text-xs text-white/55">
                        Pickup Date &amp; Time
                      </dt>
                      <dd className="mt-1 font-semibold text-white">
                        {formatDateTime(booking.startDate)}
                      </dd>
                    </div>

                    {booking.tripType === "round-trip" && booking.endDate && (
                      <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                        <dt className="text-xs text-white/55">Return Date</dt>
                        <dd className="mt-1 font-semibold text-white">
                          {formatDisplayDate(booking.endDate)}
                        </dd>
                      </div>
                    )}

                    <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                      <dt className="text-xs text-white/55">Trip Type</dt>
                      <dd className="mt-1 font-semibold text-white">
                        {formatTripType(booking.tripType)}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F]/70 p-4">
                      <dt className="text-xs text-white/55">
                        Total Kilometres
                      </dt>
                      <dd className="mt-1 flex items-center gap-1.5 font-semibold text-white">
                        <FiNavigation size={14} className="text-[#80AFFF]" />
                        {Number(booking.totalKm).toLocaleString("en-IN")} km
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Booking Details & Fare Breakdown */}
                <section className="rounded-2xl border border-white/12 bg-[#082052] p-6 shadow-lg shadow-black/20">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/25 bg-[#06132F] text-[#80AFFF]">
                      <FiFileText size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[#80AFFF]">
                        RESERVATION &amp; FARE
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        Booking Details
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#06132F]/70 p-5 text-sm">
                    <div className="flex flex-wrap justify-between gap-3">
                      <span className="text-white/60">Booking ID</span>
                      <span className="font-mono text-xs font-semibold text-[#F8F0E5]">
                        {booking._id}
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-between gap-3">
                      <span className="text-white/60">
                        Booking Creation Date
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold text-white">
                        <FiCalendar size={14} className="text-[#80AFFF]" />
                        {formatDateTime(booking.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-white/60">Booking Status</span>
                      <BookingStatusBadge status={booking.status} />
                    </div>

                    <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-3">
                      <span className="text-white/60">
                        Estimated Fare (
                        {formatCurrency(booking.pricePerKm)}/km)
                      </span>
                      <span className="font-bold text-[#F8F0E5]">
                        {formatCurrency(booking.totalPrice)}
                      </span>
                    </div>

                    {finalAgreedFare !== null && (
                      <div className="flex flex-wrap justify-between gap-3">
                        <span className="text-white/60">Final Agreed Fare</span>
                        <span className="text-base font-extrabold text-white">
                          {formatCurrency(finalAgreedFare)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-xs text-white/55">
                        Special Instructions
                      </p>
                      <p className="mt-1 text-sm leading-6 text-white/85">
                        {booking.specialInstructions?.trim()
                          ? booking.specialInstructions
                          : "No special instructions provided."}
                      </p>
                    </div>
                  </div>

                  {/* Additional Charges */}
                  <div className="mt-5 rounded-xl border border-white/10 bg-[#06132F]/70 p-5">
                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#80AFFF]">
                      Additional Charges
                    </h3>

                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-white/65">
                          Toll tax &amp; parking
                        </span>
                        <span className="text-right font-semibold text-[#F8F0E5]">
                          Payable by customer at actual cost
                        </span>
                      </div>

                      {driverCharge !== null && (
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-white/65">Driver charge</span>
                          <span className="font-semibold text-white">
                            {driverCharge === 0
                              ? "Included"
                              : formatCurrency(driverCharge)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] leading-5 text-white/55">
                      <FiInfo size={14} className="mt-0.5 shrink-0 text-[#80AFFF]" />
                      <span>
                        Toll tax and parking charges are not included in the
                        estimated fare and are payable directly at actual cost.
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Vehicle Details */}
              <aside className="rounded-2xl border border-white/12 bg-[#082052] p-6 shadow-lg shadow-black/20">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#80AFFF]">
                  CHAUFFEUR VEHICLE
                </p>
                <h2 className="mt-1 text-lg font-bold text-white">
                  Vehicle Details
                </h2>

                <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#06132F]">
                  {carImage ? (
                    <img
                      src={carImage}
                      alt={carName}
                      className="h-48 w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center text-xs text-white/40">
                      Image unavailable
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  {car?.category && (
                    <span className="inline-block rounded-full border border-white/15 bg-[#06132F] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F8F0E5]">
                      {car.category}
                    </span>
                  )}

                  <h3 className="mt-2.5 text-xl font-bold text-white">
                    {carName}
                  </h3>

                  {car?.registrationNumber && (
                    <p className="mt-1 font-mono text-xs text-white/55">
                      Reg. No: {car.registrationNumber}
                    </p>
                  )}
                </div>

                {car && (
                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-xs text-white/75">
                    <div className="rounded-lg border border-white/10 bg-[#06132F]/60 p-2.5">
                      <FiUsers className="mb-1 text-[#80AFFF]" />
                      <p className="text-[10px] text-white/50">Seats</p>
                      <p className="font-semibold text-white">
                        {car.seatingCapacity || "—"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-[#06132F]/60 p-2.5">
                      <FiDroplet className="mb-1 text-[#80AFFF]" />
                      <p className="text-[10px] text-white/50">Fuel</p>
                      <p className="font-semibold text-white">
                        {car.fuelType || "—"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-[#06132F]/60 p-2.5">
                      <FiSettings className="mb-1 text-[#80AFFF]" />
                      <p className="text-[10px] text-white/50">Gearbox</p>
                      <p className="font-semibold text-white">
                        {car.transmission || "—"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-6 border-t border-white/10 pt-5">
                  <Link
                    to="/my-bookings"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-4 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-[#80AFFF]"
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
    </main>
  );
}
