import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import { FiArrowLeft } from "react-icons/fi";
import {
  getAdminBookingById,
  updateAdminBookingStatus,
} from "../../../services/admin.service";

const formatCurrency = (val) => {
  if (typeof val !== "number" || !Number.isFinite(val)) return "—";
  return `₹${val.toLocaleString("en-IN")}`;
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminBookingDetails() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [finalAgreedFare, setFinalAgreedFare] = useState("");
  const [loading, setLoading] = useState(true);
  const [submittingAction, setSubmittingAction] = useState("");
  const submitting = Boolean(submittingAction);
  const [error, setError] = useState("");

  const fetchBooking = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminBookingById(id);
      setBooking(data);
      if (data?.finalAgreedFare !== null && data?.finalAgreedFare !== undefined) {
        setFinalAgreedFare(String(data.finalAgreedFare));
      }
    } catch (err) {
      setError(err.message || "Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void Promise.resolve().then(fetchBooking);
  }, [fetchBooking]);

  const handleStatusUpdate = async (nextStatus) => {
    if (nextStatus === "confirmed") {
      const parsed = Number(finalAgreedFare);
      if (
        finalAgreedFare === "" ||
        !Number.isFinite(parsed) ||
        parsed < 0
      ) {
        notify.error(
          "Please enter a valid non-negative Final Agreed Fare before confirming."
        );
        return;
      }
    }

    try {
      setSubmittingAction(nextStatus);
      const payload = { status: nextStatus };
      if (finalAgreedFare !== "") {
        payload.finalAgreedFare = Number(finalAgreedFare);
      }
      const updated = await updateAdminBookingStatus(id, payload);
      setBooking(updated);
      notify.success(`Booking marked as ${nextStatus}.`);
    } catch (err) {
      notify.error(err);
    } finally {
      setSubmittingAction("");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70dvh] w-full items-center justify-center text-[#082052]">
        <Loader size="medium" label="Loading booking details" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || "Booking not found."}
      </div>
    );
  }

  const isPending = booking.status === "pending";
  const isConfirmed = booking.status === "confirmed";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#082052]/70 hover:text-[#082052]"
          >
            <FiArrowLeft size={14} />
            Back to Bookings
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-[#082052]">
            Booking #{booking._id.slice(-6).toUpperCase()}
          </h1>
        </div>

        <span className="inline-flex w-fit rounded-full border border-[#082052]/20 bg-[#F8F0E5] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#082052]">
          Status: {booking.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Customer, Journey, Vehicle */}
        <div className="space-y-6 lg:col-span-2">
          {/* Customer Details */}
          <div className="rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#082052]/70">
              Customer Details
            </h2>
            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#082052]/60">Name</p>
                <p className="font-bold text-[#082052]">
                  {booking.user?.name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Email</p>
                <p className="font-medium text-[#082052]">
                  {booking.user?.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Phone</p>
                <p className="font-bold text-[#082052]">{booking.phone}</p>
              </div>
            </div>
          </div>

          {/* Journey Details */}
          <div className="rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#082052]/70">
              Journey Details
            </h2>
            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#082052]/60">Pickup Location</p>
                <p className="font-bold text-[#082052]">
                  {booking.pickupLocation}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Drop Location</p>
                <p className="font-bold text-[#082052]">
                  {booking.dropLocation}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Journey Start</p>
                <p className="font-medium text-[#082052]">
                  {formatDateTime(booking.startDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Return / End</p>
                <p className="font-medium text-[#082052]">
                  {formatDateTime(booking.endDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">Trip Type</p>
                <p className="font-bold capitalize text-[#082052]">
                  {booking.bookingType === "local-package"
                    ? "Local Package"
                    : booking.bookingType === "tour-package"
                      ? "Tour Package"
                      : booking.tripType}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#082052]/60">
                  {booking.bookingType === "tour-package" ? "Duration" : "Total Distance"}
                </p>
                <p className="font-bold text-[#082052]">
                  {booking.bookingType === "tour-package"
                    ? booking.packageSnapshot?.duration || "As per package"
                    : `${booking.totalKm} km`}
                </p>
              </div>
            </div>
            {booking.specialInstructions && (
              <div className="mt-4 rounded-xl bg-[#F8F0E5]/50 p-3 text-xs text-[#082052]">
                <span className="font-bold">Special Instructions: </span>
                {booking.specialInstructions}
              </div>
            )}
          </div>

          {/* Vehicle Details */}
          {booking.car && (
            <div className="rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-xs">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#082052]/70">
                Vehicle Details
              </h2>
              <div className="flex items-center gap-4">
                <img
                  src={booking.car.images?.[0]?.url || "/placeholder-car.png"}
                  alt={`${booking.car.brand} ${booking.car.model}`}
                  className="h-20 w-28 rounded-xl border border-[#082052]/10 object-cover"
                />
                <div className="text-sm">
                  <p className="text-base font-extrabold text-[#082052]">
                    {booking.car.brand} {booking.car.model}
                  </p>
                  <p className="text-xs text-[#082052]/65">
                    {booking.car.category} • {booking.car.registrationNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#082052]/80">
                    {booking.bookingType && booking.bookingType !== "direct"
                      ? `Package Fare: ${formatCurrency(booking.packageSnapshot?.packagePrice ?? booking.totalPrice)}`
                      : `Snapshot Rate: ${formatCurrency(booking.pricePerKm)}/km`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Pricing & Approval Workflow */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#082052]/70">
              Pricing & Approval
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#082052]/70">Base Estimated Fare</span>
                <span className="font-bold text-[#082052]">
                  {formatCurrency(booking.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#082052]/70">
                  Car-wise Driver Charge (Snapshot)
                </span>
                <span className="font-bold text-[#082052]">
                  {formatCurrency(booking.driverCharge ?? 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#082052]/10 pt-2">
                <span className="text-[#082052]/70">Final Agreed Fare</span>
                <span className="font-extrabold text-[#082052]">
                  {booking.finalAgreedFare !== null &&
                  booking.finalAgreedFare !== undefined
                    ? formatCurrency(booking.finalAgreedFare)
                    : "Not set"}
                </span>
              </div>
            </div>

            <p className="rounded-xl bg-[#F8F0E5]/60 p-3 text-xs text-[#082052]/80">
              Note: Toll tax and parking charges are payable by the customer at actual cost.
            </p>

            {(isPending || isConfirmed) && (
              <div className="space-y-3 border-t border-[#082052]/10 pt-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#082052]">
                    Final Agreed Fare (₹) {isPending ? "*" : ""}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={finalAgreedFare}
                    onChange={(e) => setFinalAgreedFare(e.target.value)}
                    placeholder="Enter agreed fare"
                    className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  {isPending && (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusUpdate("confirmed")}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F8F0E5] py-2.5 text-xs font-extrabold text-[#082052] ring-1 ring-[#082052]/15 hover:bg-[#082052] hover:text-white disabled:opacity-50"
                      >
                        {submittingAction === "confirmed" && <Loader size="small" label="" />}
                        <span>
                          {submittingAction === "confirmed" ? "Confirming..." : "Confirm Booking"}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusUpdate("rejected")}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        {submittingAction === "rejected" && <Loader size="small" label="" />}
                        <span>
                          {submittingAction === "rejected" ? "Rejecting..." : "Reject Booking"}
                        </span>
                      </button>
                    </>
                  )}

                  {isConfirmed && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleStatusUpdate("completed")}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#082052] py-2.5 text-xs font-extrabold text-white hover:bg-[#082052]/90 disabled:opacity-50"
                    >
                      {submittingAction === "completed" && <Loader size="small" label="" />}
                      <span>
                        {submittingAction === "completed" ? "Updating..." : "Mark as Completed"}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleStatusUpdate("cancelled")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#082052]/15 py-2.5 text-xs font-bold text-[#082052] hover:bg-[#F8F0E5]/50 disabled:opacity-50"
                  >
                    {submittingAction === "cancelled" && <Loader size="small" label="" />}
                    <span>
                      {submittingAction === "cancelled" ? "Cancelling..." : "Cancel Booking"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
