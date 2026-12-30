import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
} from "react-icons/fi";
import { LuCarFront } from "react-icons/lu";

import useAuth from "../../../hooks/useAuth";
import SlideToConfirmButton from "../../../components/SlideToConfirmButton";
import DatePickerField from "../../../components/DatePickerField";
import TimePickerField from "../../../components/TimePickerField";
import formatINR from "../../../lib/formatCurrency";
import notify from "../../../lib/notify";
import { getLocalPackageById } from "../../../services/localPackage.service";
import {
  createBooking,
  estimateBookingPrice,
} from "../../../services/booking.service";
import {
  formatDisplayDate,
  getTodayDateString,
} from "../utils/journeyParams";
import BookingContactFields from "../components/BookingContactFields";
import BookingPackageSkeleton from "../components/BookingPackageSkeleton";
import BookingPriceBreakdown from "../components/BookingPriceBreakdown";

const PHONE_REGEX = /^[6-9]\d{9}$/;

export default function LocalPackageBooking() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [fetchState, setFetchState] = useState({
    requestId: "",
    pkg: null,
    error: "",
  });

  const [selectedCarId, setSelectedCarId] = useState(
    () => (searchParams.get("carId") || "").trim()
  );
  const [form, setForm] = useState(() => ({
    journeyDate: "",
    pickupTime: "09:00",
    pickupLocation: "",
    phone: user?.phone || "",
    specialInstructions: "",
  }));

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [step, setStep] = useState("form"); // "form" | "summary" | "success"
  const [estimateState, setEstimateState] = useState({
    key: "",
    data: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const confirmTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getLocalPackageById(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setFetchState({ requestId: id, pkg: data, error: "" });
        const cars = Array.isArray(data?.availableCars) ? data.availableCars : [];
        const preselected = cars.find(
          (entry) => entry.car?._id === (searchParams.get("carId") || "").trim()
        );
        if (preselected) {
          setSelectedCarId(preselected.car._id);
        } else if (cars[0]?.car?._id) {
          setSelectedCarId(cars[0].car._id);
        }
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
          requestId: id,
          pkg: null,
          error: err?.message || "Unable to load local package details.",
        });
      });

    return () => controller.abort();
  }, [id, searchParams]);

  const loading = fetchState.requestId !== id;
  const pkg = loading ? null : fetchState.pkg;
  const loadError = loading ? "" : fetchState.error;

  const availableCars = useMemo(
    () => (Array.isArray(pkg?.availableCars) ? pkg.availableCars : []),
    [pkg]
  );

  const selectedCarEntry = useMemo(
    () =>
      availableCars.find((entry) => entry.car?._id === selectedCarId) ||
      availableCars[0] ||
      null,
    [availableCars, selectedCarId]
  );

  const estimateKey =
    pkg?._id && selectedCarEntry?.car?._id
      ? `${pkg._id}:${selectedCarEntry.car._id}`
      : "";

  useEffect(() => {
    if (!estimateKey) return;
    const controller = new AbortController();

    estimateBookingPrice(
      {
        bookingType: "local-package",
        localPackageId: pkg._id,
        carId: selectedCarEntry.car._id,
      },
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setEstimateState({ key: estimateKey, data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setEstimateState({ key: estimateKey, data: null });
        }
      });

    return () => controller.abort();
  }, [estimateKey, pkg?._id, selectedCarEntry?.car?._id]);

  const estimating = Boolean(estimateKey) && estimateState.key !== estimateKey;
  const estimate = estimateState.key === estimateKey ? estimateState.data : null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!selectedCarEntry?.car?._id) {
      nextErrors.car = "Please select a vehicle for this package.";
    }
    if (!form.journeyDate) {
      nextErrors.journeyDate = "Travel date is required.";
    } else if (form.journeyDate < getTodayDateString()) {
      nextErrors.journeyDate = "Travel date cannot be in the past.";
    }
    if (!form.pickupLocation.trim()) {
      nextErrors.pickupLocation = "Pickup location is required.";
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReview = (event) => {
    event.preventDefault();
    setApiError("");
    if (!validateForm()) return;
    setStep("summary");
  };

  const handleConfirmBooking = async () => {
    if (submitting || !pkg?._id || !selectedCarEntry?.car?._id) return;
    setSubmitting(true);
    setApiError("");

    try {
      const timePart =
        form.pickupTime && /^\d{2}:\d{2}$/.test(form.pickupTime)
          ? form.pickupTime
          : "09:00";
      const startDate = new Date(`${form.journeyDate}T${timePart}:00`).toISOString();

      const created = await createBooking({
        bookingType: "local-package",
        localPackage: pkg._id,
        car: selectedCarEntry.car._id,
        pickupLocation: form.pickupLocation.trim(),
        startDate,
        phone: form.phone.trim(),
        specialInstructions: form.specialInstructions.trim(),
      });

      setSubmittedBooking(created);
      setBookingConfirmed(true);
      notify.success("Local package booking request submitted.");
      confirmTimerRef.current = setTimeout(() => {
        setStep("success");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1100);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to submit booking. Please try again.";
      setApiError(message);
      notify.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to={`/packages/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
        >
          <FiArrowLeft size={14} />
          BACK TO PACKAGE DETAILS
        </Link>

        <div className="mt-2.5 mb-5 border-b border-[var(--nex-border)] pb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--nex-focus-ring)]">
            Local Package Booking
          </span>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            {pkg?.packageName || "Book Local Package"}
          </h1>
        </div>

        {loading ? (
          <BookingPackageSkeleton />
        ) : loadError || !pkg ? (
          <div className="rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-6 text-sm text-[var(--nex-badge-danger-text)]">
            <div className="flex items-center gap-2 font-bold">
              <FiAlertCircle size={16} />
              <span>{loadError || "Local package not found."}</span>
            </div>
          </div>
        ) : step === "success" && submittedBooking ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center">
            <FiCheckCircle
              size={44}
              className="mx-auto text-emerald-500"
            />
            <h2 className="mt-4 text-2xl font-extrabold">
              Local Package Booking Submitted
            </h2>
            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Booking Reference:{" "}
              <span className="font-bold text-[var(--nex-text)]">
                #{submittedBooking._id?.slice(-6).toUpperCase()}
              </span>
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/my-bookings"
                className="rounded-xl bg-[var(--nex-btn-bg)] px-6 py-3 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] hover:bg-[var(--nex-btn-hover)]"
              >
                VIEW MY BOOKINGS
              </Link>
              <Link
                to="/packages"
                className="rounded-xl border border-[var(--nex-border)] px-6 py-3 text-xs font-bold hover:bg-[var(--nex-hover-bg)]"
              >
                BROWSE PACKAGES
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              {/* Read-only package details */}
              <section className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
                {pkg.image?.url && (
                  <img
                    src={pkg.image.url}
                    alt={pkg.packageName}
                    className="h-48 w-full object-cover sm:h-56"
                  />
                )}
                <div className="p-5">
                  <h2 className="text-lg font-extrabold">{pkg.packageName}</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3">
                      <p className="text-[var(--nex-text-muted)]">Duration</p>
                      <p className="mt-1 flex items-center gap-1 font-bold">
                        <FiClock size={13} /> {pkg.durationHours} hrs
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3">
                      <p className="text-[var(--nex-text-muted)]">Included KM</p>
                      <p className="mt-1 flex items-center gap-1 font-bold">
                        <FiMapPin size={13} /> {pkg.includedKm} km
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3">
                      <p className="text-[var(--nex-text-muted)]">Extra KM</p>
                      <p className="mt-1 font-bold">
                        {formatINR(pkg.extraKmRate)}/km
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3">
                      <p className="text-[var(--nex-text-muted)]">Extra Hour</p>
                      <p className="mt-1 font-bold">
                        {formatINR(pkg.extraHourRate)}/hr
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {step === "form" ? (
                <form
                  onSubmit={handleReview}
                  className="space-y-4 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5"
                >
                  <h2 className="text-base font-extrabold">
                    Select Vehicle &amp; Journey Details
                  </h2>

                  {apiError && (
                    <div className="rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-3 text-xs text-[var(--nex-badge-danger-text)]">
                      {apiError}
                    </div>
                  )}

                  {/* Vehicle selection */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[var(--nex-text)]">
                      Available Vehicles *
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {availableCars.map((entry) => {
                        const car = entry.car;
                        if (!car) return null;
                        const active = selectedCarEntry?.car?._id === car._id;
                        return (
                          <button
                            key={car._id}
                            type="button"
                            onClick={() => setSelectedCarId(car._id)}
                            className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                              active
                                ? "border-[var(--nex-focus-ring)] bg-[var(--nex-hover-bg)]"
                                : "border-[var(--nex-border)] bg-[var(--nex-bg)] hover:bg-[var(--nex-hover-bg)]"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                                <LuCarFront size={14} className="shrink-0" /> {car.brand} {car.model}
                              </p>
                              <p className="text-xs text-[var(--nex-text-muted)]">
                                {car.category} • {car.seatingCapacity} seats
                              </p>
                            </div>
                            <span className="shrink-0 text-sm font-extrabold">
                              {formatINR(entry.packagePrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.car && (
                      <p className="mt-1 text-xs text-rose-500">{errors.car}</p>
                    )}
                  </div>

                  {/* Customer-entered journey fields only */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="local-date"
                        className="mb-1.5 block text-xs font-semibold"
                      >
                        Travel Date *
                      </label>
                      <div className="relative">
                        <FiCalendar
                          size={15}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
                        />
                        <DatePickerField
                          id="local-date"
                          name="journeyDate"
                          min={getTodayDateString()}
                          value={form.journeyDate}
                          onChange={handleChange}
                          placeholder="Select travel date"
                          className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] py-3 pl-10 pr-4 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                        />
                      </div>
                      {errors.journeyDate && (
                        <p className="mt-1 text-xs text-rose-500">
                          {errors.journeyDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="local-time"
                        className="mb-1.5 block text-xs font-semibold"
                      >
                        Pickup Time
                      </label>
                      <div className="relative">
                        <FiClock
                          size={15}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
                        />
                        <TimePickerField
                          id="local-time"
                          name="pickupTime"
                          value={form.pickupTime}
                          onChange={handleChange}
                          placeholder="Select pickup time"
                          className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] py-3 pl-10 pr-4 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="local-pickup"
                      className="mb-1.5 block text-xs font-semibold"
                    >
                      Pickup Location *
                    </label>
                    <div className="relative">
                      <FiMapPin
                        size={15}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
                      />
                      <input
                        id="local-pickup"
                        name="pickupLocation"
                        type="text"
                        value={form.pickupLocation}
                        onChange={handleChange}
                        placeholder="Enter pickup address or landmark"
                        className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] py-3 pl-10 pr-4 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                      />
                    </div>
                    {errors.pickupLocation && (
                      <p className="mt-1 text-xs text-rose-500">
                        {errors.pickupLocation}
                      </p>
                    )}
                  </div>

                  <BookingContactFields
                    phone={form.phone}
                    specialInstructions={form.specialInstructions}
                    errors={errors}
                    onChange={handleChange}
                  />

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[var(--nex-btn-bg)] py-3.5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
                  >
                    REVIEW BOOKING
                  </button>
                </form>
              ) : (
                <div className="space-y-5 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6">
                  <h2 className="text-base font-extrabold">
                    Confirm Local Package Booking
                  </h2>

                  {apiError && (
                    <div className="rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-3 text-xs text-[var(--nex-badge-danger-text)]">
                      {apiError}
                    </div>
                  )}

                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Package
                      </dt>
                      <dd className="font-bold">{pkg.packageName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Vehicle
                      </dt>
                      <dd className="font-bold">
                        {selectedCarEntry?.car?.brand}{" "}
                        {selectedCarEntry?.car?.model}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Travel Date &amp; Time
                      </dt>
                      <dd className="font-bold">
                        {formatDisplayDate(form.journeyDate)} • {form.pickupTime}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Pickup Location
                      </dt>
                      <dd className="font-bold">{form.pickupLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[var(--nex-text-muted)]">
                        Contact Phone
                      </dt>
                      <dd className="font-bold">{form.phone}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-col gap-3 pt-2">
                    <SlideToConfirmButton
                      onConfirm={handleConfirmBooking}
                      submitting={submitting}
                      confirmed={bookingConfirmed}
                    />
                    <button
                      type="button"
                      disabled={submitting || bookingConfirmed}
                      onClick={() => setStep("form")}
                      className="h-11 w-full whitespace-nowrap rounded-xl border border-[var(--nex-border)] px-5 text-xs font-bold hover:bg-[var(--nex-hover-bg)] disabled:opacity-50"
                    >
                      EDIT DETAILS
                    </button>
                  </div>
                </div>
              )}
            </div>

            <BookingPriceBreakdown
              estimate={estimate}
              estimating={estimating}
              selectedCarEntry={selectedCarEntry}
              extraLines={[
                { label: "Duration", value: `${pkg.durationHours} hrs` },
                { label: "Included Distance", value: `${pkg.includedKm} km` },
                { label: "Extra KM Rate", value: `${formatINR(pkg.extraKmRate)}/km` },
                { label: "Extra Hour Rate", value: `${formatINR(pkg.extraHourRate)}/hr` },
              ]}
            />
          </div>
        )}
      </div>
    </main>
  );
}
