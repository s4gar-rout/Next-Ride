import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Loader from "../../../components/Loader";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiInfo,
  FiMail,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiUser,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";
import api from "../../../lib/api";
import formatINR from "../../../lib/formatCurrency";
import notify from "../../../lib/notify";
import { getCarById } from "../../../services/car.service";
import { createBooking } from "../../../services/booking.service";
import {
  buildJourneySearchParams,
  formatCurrency,
  formatDisplayDate,
  formatTripType,
  getTodayDateString,
  readJourneyParams,
} from "../utils/journeyParams";

function buildStartAndEndDates({ journeyDate, pickupTime, endDate, tripType }) {
  const timePart =
    pickupTime && /^\d{2}:\d{2}$/.test(pickupTime) ? pickupTime : "00:00";
  const start = new Date(`${journeyDate}T${timePart}:00`);

  let end;
  if (tripType === "round-trip" && endDate) {
    end = new Date(`${endDate}T23:59:59`);
  } else {
    end = new Date(`${journeyDate}T23:59:59`);
  }

  // Ensure endDate is strictly after startDate even for late-night pickup times.
  if (end <= start) {
    end = new Date(start.getTime() + 60 * 60 * 1000);
  }

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

/**
 * Safely read optional future Admin-configured car fields without inventing defaults.
 */
function getOptionalCarPricingInfo(car) {
  const rawDriverCharge = car?.pricing?.driverCharge ?? car?.driverCharge;
  const numericDriverCharge = Number(rawDriverCharge);
  const driverCharge =
    rawDriverCharge !== undefined &&
    rawDriverCharge !== null &&
    rawDriverCharge !== "" &&
    Number.isFinite(numericDriverCharge) &&
    numericDriverCharge >= 0
      ? numericDriverCharge
      : null;

  const isPriceNegotiable = Boolean(
    car?.isPriceNegotiable ?? car?.pricing?.isPriceNegotiable
  );

  const rawMessage =
    car?.priceNegotiationMessage ?? car?.pricing?.priceNegotiationMessage;
  const priceNegotiationMessage =
    isPriceNegotiable && typeof rawMessage === "string" && rawMessage.trim()
      ? rawMessage.trim()
      : "";

  return {
    driverCharge,
    isPriceNegotiable,
    priceNegotiationMessage,
  };
}

function AdditionalChargesNote() {
  return (
    <div className="space-y-2 border-t border-[var(--nex-border)] pt-3 text-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[var(--nex-text-muted)]">Toll tax</span>
        <span className="text-right font-medium text-[var(--nex-text)]">
          Payable at actual cost
        </span>
      </div>

      <div className="flex items-start justify-between gap-3">
        <span className="text-[var(--nex-text-muted)]">Parking</span>
        <span className="text-right font-medium text-[var(--nex-text)]">
          Payable at actual cost
        </span>
      </div>
    </div>
  );
}

export default function Booking() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const carId = (searchParams.get("carId") || "").trim();
  const initialJourney = useMemo(
    () => readJourneyParams(searchParams),
    [searchParams]
  );

  const [carState, setCarState] = useState({
    carId: "",
    data: null,
    error: "",
  });

  const [form, setForm] = useState(() => ({
    tripType: initialJourney.tripType || "one-way",
    pickupLocation: initialJourney.pickup || "",
    dropLocation: initialJourney.drop || "",
    journeyDate: initialJourney.date || "",
    endDate:
      initialJourney.tripType === "round-trip" ? initialJourney.date || "" : "",
    pickupTime: "",
    totalKm: initialJourney.totalKm || "",
    phone: user?.phone || "",
    specialInstructions: "",
  }));

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [step, setStep] = useState("form"); // "form" | "summary" | "success"
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateBreakdown, setEstimateBreakdown] = useState(null);

  const handleEstimatePrice = async (event) => {
    if (event) event.preventDefault();
    if (!car || estimating) return;
    setApiError("");
    if (!validateForm()) return;

    setEstimating(true);
    try {
      const res = await api.post("/bookings/estimate", {
        carId: car._id,
        tripType: form.tripType,
        totalKm: Number(form.totalKm) || 0,
        pickupTime: form.pickupTime || null,
        days: 1,
      });
      setEstimateBreakdown(res.data?.data || null);
      setStep("summary");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      notify.error(err);
    } finally {
      setEstimating(false);
    }
  };

  const submittingRef = useRef(false);
  const minDate = getTodayDateString();

  // Back link preserves journey params so user doesn't lose search context.
  const backToCarsQuery = buildJourneySearchParams({
    pickup: form.pickupLocation.trim() || initialJourney.pickup,
    drop: form.dropLocation.trim() || initialJourney.drop,
    date: form.journeyDate || initialJourney.date,
    tripType: form.tripType,
    totalKm: form.totalKm || initialJourney.totalKm,
  }).toString();

  const backToCarsUrl = backToCarsQuery ? `/cars?${backToCarsQuery}` : "/cars";

  // Fetch exact selected car from backend to verify existence & availability.
  useEffect(() => {
    if (!carId) return;

    const controller = new AbortController();

    getCarById(carId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setCarState({ carId, data: result, error: "" });
        }
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          error.name === "CanceledError" ||
          error.name === "AbortError"
        ) {
          return;
        }

        setCarState({
          carId,
          data: null,
          error: error.message || "Unable to load selected vehicle details.",
        });
      });

    return () => controller.abort();
  }, [carId]);

  const loadingCar = Boolean(carId) && carState.carId !== carId;
  const car = carId && carState.carId === carId ? carState.data : null;
  const carError = carId && carState.carId === carId ? carState.error : "";

  const { driverCharge, isPriceNegotiable, priceNegotiationMessage } = useMemo(
    () =>
      getOptionalCarPricingInfo(
        carId && carState.carId === carId ? carState.data : null
      ),
    [carId, carState.carId, carState.data]
  );

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
  };

  const handleTripTypeChange = (nextType) => {
    setForm((previous) => ({
      ...previous,
      tripType: nextType,
      endDate:
        nextType === "round-trip"
          ? previous.endDate || previous.journeyDate
          : "",
    }));
    setErrors((previous) => ({ ...previous, tripType: "", endDate: "" }));
    setApiError("");
  };

  const ratePerKm =
    form.tripType === "round-trip"
      ? car?.pricing?.roundTripPerKm
      : car?.pricing?.oneWayPerKm;

  const hasValidRate =
    typeof ratePerKm === "number" && Number.isFinite(ratePerKm) && ratePerKm > 0;


  const validateForm = () => {
    const nextErrors = {};

    const pickup = form.pickupLocation.trim();
    const drop = form.dropLocation.trim();
    const phone = form.phone.trim();

    if (!["one-way", "round-trip"].includes(form.tripType)) {
      nextErrors.tripType = "Please select a valid trip type.";
    }

    if (!pickup) {
      nextErrors.pickupLocation = "Pickup location is required.";
    }

    if (!drop) {
      nextErrors.dropLocation = "Drop location is required.";
    } else if (pickup && pickup.toLowerCase() === drop.toLowerCase()) {
      nextErrors.dropLocation = "Pickup and drop locations cannot be the same.";
    }

    if (!form.journeyDate) {
      nextErrors.journeyDate = "Please select your journey date.";
    } else if (form.journeyDate < minDate) {
      nextErrors.journeyDate = "Journey date cannot be in the past.";
    }

    if (form.tripType === "round-trip") {
      if (!form.endDate) {
        nextErrors.endDate = "Please select your return date.";
      } else if (form.journeyDate && form.endDate < form.journeyDate) {
        nextErrors.endDate = "Return date cannot be before the journey date.";
      }
    }

    if (
      !form.totalKm ||
      !Number.isFinite(Number(form.totalKm)) ||
      Number(form.totalKm) < 1
    ) {
      nextErrors.totalKm = "Enter an estimated distance of at least 1 km.";
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (form.specialInstructions.length > 500) {
      nextErrors.specialInstructions =
        "Special instructions cannot exceed 500 characters.";
    }

    if (!hasValidRate) {
      setApiError(
        `Pricing is not configured for ${formatTripType(form.tripType).toLowerCase()} trips on this vehicle. Please select another trip type or vehicle.`
      );
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 && hasValidRate;
  };

  const handleConfirmSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setApiError("");

    if (!car) {
      setApiError("Please select a valid available vehicle before continuing.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setApiError("");

    try {
      const { startDate, endDate } = buildStartAndEndDates({
        journeyDate: form.journeyDate,
        pickupTime: form.pickupTime,
        endDate: form.endDate,
        tripType: form.tripType,
      });

      // Only send journey + car + contact fields; backend derives user and base fare.
      const payload = {
        car: car._id,
        tripType: form.tripType,
        pickupLocation: form.pickupLocation.trim(),
        dropLocation: form.dropLocation.trim(),
        startDate,
        endDate,
        totalKm: Number(form.totalKm),
        phone: form.phone.trim(),
        ...(form.specialInstructions.trim() && {
          specialInstructions: form.specialInstructions.trim(),
        }),
      };

      const booking = await createBooking(payload);
      setSubmittedBooking(booking);
      setStep("success");
      notify.success("Booking request submitted successfully.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const rawFieldErrors = error.fieldErrors || {};
      const mapped = {};
      for (const [field, message] of Object.entries(rawFieldErrors)) {
        if (field === "startDate") mapped.journeyDate = message;
        else mapped[field] = message;
      }

      if (Object.keys(mapped).length > 0) {
        setErrors((previous) => ({ ...previous, ...mapped }));
        setStep("form");
      } else {
        notify.error(error);
      }

      setApiError(
        error.message ||
          "Unable to submit your booking request. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const image = car?.images?.find((item) => item?.url)?.url;

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 text-sm font-medium text-[var(--nex-text)] outline-none transition-colors placeholder:text-[var(--nex-text-muted)] focus:border-[#80AFFF] focus:ring-2 focus:ring-[#80AFFF]/20";

  const readonlyInputClass =
    "mt-2 flex h-11 w-full items-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/60 px-4 text-sm font-medium text-[var(--nex-text-muted)]";

  const labelClass = "text-xs font-semibold text-[var(--nex-text)]";

  const renderError = (field) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs font-medium text-[var(--nex-error)]" role="alert">
        {errors[field]}
      </p>
    ) : null;

  // Customer-facing booking confirmation view (kept separate from internal DB status).
  if (step === "success" && submittedBooking) {
    return (
      <main className="min-h-screen bg-[var(--nex-input-bg)] pb-12 pt-22 text-[var(--nex-text)] sm:pb-16 sm:pt-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-focus-ring)]">
                <FiCheckCircle size={24} />
              </div>

              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--nex-focus-ring)]">
                  REQUEST RECEIVED
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[var(--nex-text)]">
                  Thank you for choosing NEXTRIDE!
                </h1>
              </div>
            </div>

            <p className="text-sm leading-6 text-[var(--nex-text-muted)]">
              Your booking request has been received successfully. Our team will
              contact you shortly to discuss the final fare and confirm your
              journey.
            </p>

            <div className="mt-6 space-y-3 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] p-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--nex-text-muted)]">Booking Reference</span>
                <span className="break-all text-right font-mono text-xs font-semibold text-[var(--nex-text)]">
                  {submittedBooking._id}
                </span>
              </div>

              {car && (
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--nex-text-muted)]">Selected Vehicle</span>
                  <span className="text-right font-semibold text-[var(--nex-text)]">
                    {car.brand} {car.model}
                  </span>
                </div>
              )}

              <div className="flex justify-between gap-4">
                <span className="text-[var(--nex-text-muted)]">Trip Type</span>
                <span className="font-semibold text-[var(--nex-text)]">
                  {formatTripType(submittedBooking.tripType)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[var(--nex-text-muted)]">Pickup &amp; Drop</span>
                <span className="text-right font-semibold text-[var(--nex-text)]">
                  {submittedBooking.pickupLocation} &rarr;{" "}
                  {submittedBooking.dropLocation}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[var(--nex-text-muted)]">
                  {submittedBooking.tripType === "round-trip"
                    ? "Journey & Return Dates"
                    : "Journey Date"}
                </span>
                <span className="text-right font-semibold text-[var(--nex-text)]">
                  {formatDisplayDate(submittedBooking.startDate)}
                  {submittedBooking.tripType === "round-trip" &&
                  submittedBooking.endDate
                    ? ` - ${formatDisplayDate(submittedBooking.endDate)}`
                    : ""}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-[var(--nex-text-muted)]">Estimated Distance</span>
                <span className="font-semibold text-[var(--nex-text)]">
                  {Number(submittedBooking.totalKm).toLocaleString("en-IN")} km
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-[var(--nex-border)] pt-3">
                <span className="text-[var(--nex-text-muted)]">
                  Estimated Base Fare (
                  {formatCurrency(submittedBooking.pricePerKm)}/km)
                </span>
                <span className="text-lg font-bold text-[var(--nex-text)]">
                  {formatCurrency(submittedBooking.totalPrice)}
                </span>
              </div>

              {driverCharge !== null && (
                <div className="flex justify-between gap-4 text-xs">
                  <span className="text-[var(--nex-text-muted)]">Driver charge</span>
                  <span className="font-semibold text-[var(--nex-text)]">
                    {driverCharge === 0
                      ? "Included"
                      : formatCurrency(driverCharge)}
                  </span>
                </div>
              )}

              <AdditionalChargesNote />
            </div>

            {isPriceNegotiable && priceNegotiationMessage && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-xs leading-5 text-[var(--nex-text-muted)]">
                <FiInfo className="mt-0.5 shrink-0 text-[var(--nex-focus-ring)]" />
                <span>{priceNegotiationMessage}</span>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-[var(--nex-text-muted)]">
              Toll tax and parking charges are not included in the estimated
              base fare and are payable directly by the customer at actual cost.
              Our team will reach out to finalize your trip details.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/cars"
                className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--nex-btn-bg)] px-6 py-3 text-sm font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] sm:flex-1 sm:text-xs"
              >
                BROWSE CARS
              </Link>

              <Link
                to="/"
                className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[var(--nex-border)] px-6 py-3 text-sm font-bold tracking-wide text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)] sm:flex-1 sm:text-xs"
              >
                BACK TO HOME
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--nex-bg)] pb-12 pt-22 text-[var(--nex-text)] sm:pb-16 sm:pt-24">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-4 sm:mb-5">
          <Link
            to={backToCarsUrl}
            className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-focus-ring)]"
          >
            <FiArrowLeft />
            BACK TO AVAILABLE CARS
          </Link>

          <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)] sm:text-3xl lg:text-4xl">
            Complete your booking.
          </h1>
        </div>

        {/* Loading state */}
        {loadingCar && (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8">
            <Loader
              size="medium"
              label="Loading your selected vehicle..."
              showLabel
            />
          </div>
        )}

        {/* Missing or invalid car error */}
        {!loadingCar && (!carId || carError || !car) && (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="mt-0.5 shrink-0 text-xl text-[var(--nex-error)]" />
              <div>
                <h2 className="text-xl font-bold text-[var(--nex-text)]">
                  {carId ? "Vehicle unavailable" : "No vehicle selected"}
                </h2>
                <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
                  {carError ||
                    "Please choose an available vehicle from our fleet to continue."}
                </p>
              </div>
            </div>

            <Link
              to={backToCarsUrl}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
            >
              Explore available cars <FiArrowRight />
            </Link>
          </div>
        )}

        {/* Step 1: Mobile/Tablet single-column + Desktop two-column */}
        {!loadingCar && !carError && car && step === "form" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(340px,0.9fr)] lg:items-stretch lg:gap-5">
            <div className="flex h-full min-w-0 flex-col gap-5">
              {/* Mobile/Tablet Compact Vehicle Card (no large image) */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-4 sm:p-5 lg:hidden">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--nex-focus-ring)]">
                    SELECTED VEHICLE
                  </p>
                  <h2 className="mt-1 text-base font-bold text-[var(--nex-text)]">
                    {car.brand} {car.model}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--nex-text-muted)]">
                    {car.category} &middot; {car.seatingCapacity} Seats &middot; {car.fuelType}
                  </p>
                </div>
                <Link
                  to={backToCarsUrl}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)]"
                >
                  Change vehicle
                </Link>
              </div>

              <form id="booking-details-form" onSubmit={handleEstimatePrice} noValidate className="flex flex-1 flex-col gap-5">
                  {/* Journey Details */}
                  <section className="flex flex-1 flex-col rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-4 sm:p-5">
                    <div className="mb-4 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] text-[var(--nex-focus-ring)]">
                          <FiMapPin size={18} />
                        </div>

                        <div>
                          <h2 className="text-lg font-bold text-[var(--nex-text)]">
                            Journey details
                          </h2>
                        </div>
                      </div>

                      <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[240px]">
                        {[
                          { value: "one-way", label: "One Way" },
                          { value: "round-trip", label: "Round Trip" },
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleTripTypeChange(option.value)}
                            className={`h-10 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                              form.tripType === option.value
                                ? "border-[#80AFFF] bg-[var(--nex-input-bg)] text-[var(--nex-text)]"
                                : "border-[var(--nex-border)] bg-[var(--nex-input-bg)]/50 text-[var(--nex-text-muted)] hover:border-[var(--nex-focus-ring)]"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {renderError("tripType")}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="pickupLocation" className={labelClass}>
                          Pickup location
                        </label>
                        <input
                          id="pickupLocation"
                          name="pickupLocation"
                          value={form.pickupLocation}
                          onChange={updateField}
                          placeholder="Enter pickup location"
                          className={inputClass}
                        />
                        {renderError("pickupLocation")}
                      </div>

                      <div>
                        <label htmlFor="dropLocation" className={labelClass}>
                          Drop location
                        </label>
                        <input
                          id="dropLocation"
                          name="dropLocation"
                          value={form.dropLocation}
                          onChange={updateField}
                          placeholder="Enter destination"
                          className={inputClass}
                        />
                        {renderError("dropLocation")}
                      </div>

                      <div>
                        <label htmlFor="journeyDate" className={labelClass}>
                          Journey date
                        </label>
                        <div className="relative">
                          <FiCalendar className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                          <input
                            id="journeyDate"
                            type="date"
                            name="journeyDate"
                            min={minDate}
                            value={form.journeyDate}
                            onChange={updateField}
                            className={`${inputClass} nex-date-input-dark pl-11`}
                          />
                        </div>
                        {renderError("journeyDate")}
                      </div>

                      {form.tripType === "round-trip" ? (
                        <div>
                          <label htmlFor="endDate" className={labelClass}>
                            Return date
                          </label>
                          <div className="relative">
                            <FiCalendar className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                            <input
                              id="endDate"
                              type="date"
                              name="endDate"
                              min={form.journeyDate || minDate}
                              value={form.endDate}
                              onChange={updateField}
                              className={`${inputClass} nex-date-input-dark pl-11`}
                            />
                          </div>
                          {renderError("endDate")}
                        </div>
                      ) : (
                        <div>
                          <label htmlFor="pickupTime" className={labelClass}>
                            Pickup time{" "}
                            <span className="font-normal text-[var(--nex-text-muted)]">
                              (Optional)
                            </span>
                          </label>
                          <div className="relative">
                            <FiClock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                            <input
                              id="pickupTime"
                              type="time"
                              name="pickupTime"
                              value={form.pickupTime}
                              onChange={updateField}
                              className={`${inputClass} nex-date-input-dark pl-11`}
                            />
                          </div>
                        </div>
                      )}

                      {form.tripType === "round-trip" && (
                        <div>
                          <label htmlFor="pickupTime" className={labelClass}>
                            Pickup time{" "}
                            <span className="font-normal text-[var(--nex-text-muted)]">
                              (Optional)
                            </span>
                          </label>
                          <div className="relative">
                            <FiClock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                            <input
                              id="pickupTime"
                              type="time"
                              name="pickupTime"
                              value={form.pickupTime}
                              onChange={updateField}
                              className={`${inputClass} nex-date-input-dark pl-11`}
                            />
                          </div>
                        </div>
                      )}

                      <div
                        className={
                          form.tripType === "round-trip" ? "" : "sm:col-span-2"
                        }
                      >
                        <label htmlFor="totalKm" className={labelClass}>
                          Estimated distance (KM)
                        </label>
                        <div className="relative">
                          <FiNavigation className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                          <input
                            id="totalKm"
                            name="totalKm"
                            type="number"
                            min="1"
                            max="10000"
                            step="1"
                            inputMode="numeric"
                            value={form.totalKm}
                            onChange={updateField}
                            placeholder="Enter distance in KM"
                            className={`${inputClass} pl-11`}
                          />
                        </div>
                        {renderError("totalKm")}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[var(--nex-border)] pt-4">
                      <h3 className="mb-3 text-sm font-bold text-[var(--nex-text)]">
                        Contact Details
                      </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <div>
                        <span className={labelClass}>Full name</span>
                        <div className={readonlyInputClass}>
                          <FiUser className="mr-3 shrink-0 text-[var(--nex-focus-ring)]" />
                          <span className="truncate">
                            {user?.name || "Account name"}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className={labelClass}>Email address</span>
                        <div className={readonlyInputClass}>
                          <FiMail className="mr-3 shrink-0 text-[var(--nex-focus-ring)]" />
                          <span className="truncate">
                            {user?.email || "Account email"}
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-2 xl:col-span-1">
                        <label htmlFor="phone" className={labelClass}>
                          Contact mobile number
                        </label>
                        <div className="relative">
                          <FiPhone className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={form.phone}
                            onChange={updateField}
                            placeholder="10-digit Indian mobile number"
                            autoComplete="tel-national"
                            className={`${inputClass} pl-11`}
                          />
                        </div>
                        {renderError("phone")}
                      </div>

                    </div>
                    </div>
                  </section>

                  {apiError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--nex-badge-danger-text)]"
                    >
                      <FiAlertCircle className="mt-0.5 shrink-0" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={estimating || !car}
                    className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-sm font-extrabold tracking-[0.1em] text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60 lg:hidden"
                  >
                    {estimating && <Loader size="small" label="" />}
                    <span>
                      {estimating ? "LOADING PRICE BREAKDOWN..." : "VIEW PRICE BREAKDOWN"}
                    </span>
                    {!estimating && <FiArrowRight size={16} />}
                  </button>
                </form>
            </div>

            {/* Desktop Right Column: Selected Vehicle Card */}
            <aside className="hidden min-w-0 lg:flex lg:flex-col">
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
                {image && (
                  <img
                    src={image}
                    alt={`${car.brand} ${car.model}`}
                    className="h-52 w-full shrink-0 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--nex-focus-ring)]">
                      SELECTED VEHICLE
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[var(--nex-text)]">
                      {car.brand} {car.model}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--nex-text-muted)]">
                      {car.category} &middot; {car.seatingCapacity} Seats &middot; {car.fuelType}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-[var(--nex-border)] pt-4 text-xs">
                    <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                      <span>{form.tripType === "round-trip" ? "Round-trip rate" : "One-way rate"}</span>
                      <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                        {hasValidRate ? `${formatINR(ratePerKm)}/km` : "Quote on request"}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                      <span>Driver allowance</span>
                      <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                        {driverCharge > 0 ? `${formatINR(driverCharge)}/day` : "Not configured"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto space-y-2.5 pt-2">
                    <button
                      type="submit"
                      form="booking-details-form"
                      disabled={estimating || !car}
                      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-[0.1em] text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {estimating && <Loader size="small" label="" />}
                      <span>{estimating ? "LOADING..." : "VIEW PRICE BREAKDOWN"}</span>
                      {!estimating && <FiArrowRight size={15} />}
                    </button>

                    <Link
                      to={backToCarsUrl}
                      className="flex min-h-11 w-full items-center justify-center rounded-xl border border-[var(--nex-border)] px-4 text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)]"
                    >
                      Change vehicle
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Step 2: Journey Summary & Server-Validated Price Breakdown */}
        {!loadingCar && !carError && car && step === "summary" && estimateBreakdown && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,1fr)] lg:items-start lg:gap-8">
            <div className="min-w-0 space-y-5 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--nex-focus-ring)]">
                  STEP 2 &middot; JOURNEY &amp; CUSTOMER DETAILS
                </p>
                <h2 className="mt-1 text-xl font-bold text-[var(--nex-text)]">
                  Trip details
                </h2>
              </div>

              <div className="grid gap-3 border-t border-[var(--nex-border)] pt-4 text-xs text-[var(--nex-text-muted)] sm:grid-cols-2">
                <p><span className="text-[var(--nex-text-muted)]">Trip Type:</span> {form.tripType}</p>
                <p><span className="text-[var(--nex-text-muted)]">Date:</span> {form.journeyDate}</p>
                <p className="break-words"><span className="text-[var(--nex-text-muted)]">Pickup:</span> {form.pickupLocation}</p>
                <p className="break-words"><span className="text-[var(--nex-text-muted)]">Drop:</span> {form.dropLocation}</p>
                <p><span className="text-[var(--nex-text-muted)]">Distance:</span> {estimateBreakdown.actualKm} km</p>
                {form.pickupTime && <p><span className="text-[var(--nex-text-muted)]">Time:</span> {form.pickupTime}</p>}
                <p><span className="text-[var(--nex-text-muted)]">Customer:</span> {user?.name || "Guest"}</p>
                <p><span className="text-[var(--nex-text-muted)]">Phone:</span> {form.phone}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={submitting}
                className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[var(--nex-border)] px-6 text-sm font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)] disabled:opacity-50 sm:w-auto sm:text-xs"
              >
                EDIT JOURNEY DETAILS
              </button>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
              {image && (
                <img
                  src={image}
                  alt={`${car.brand} ${car.model}`}
                  className="h-52 w-full object-cover sm:h-60"
                />
              )}
              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-bold text-[var(--nex-text)]">
                    {car.brand} {car.model}
                  </h2>
                  <p className="text-xs text-[var(--nex-text-muted)]">
                    {car.category} &middot; {car.seatingCapacity} Seats &middot; {car.fuelType}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] p-4 text-xs">
                  <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                    <span>
                      Base fare ({estimateBreakdown.actualKm} km &times;{" "}
                      {formatINR(estimateBreakdown.ratePerKm)}/km)
                    </span>
                    <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                      {formatINR(estimateBreakdown.baseFare)}
                    </span>
                  </div>
                  {estimateBreakdown.extraKm > 0 && (
                    <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                      <span>
                        Extra KM ({estimateBreakdown.extraKm} km &times;{" "}
                        {formatINR(estimateBreakdown.extraKmRate)})
                      </span>
                      <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                        {formatINR(estimateBreakdown.extraKmCharge)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                    {estimateBreakdown.driverAllowanceRate > 0 ? (
                      <>
                        <span>
                          Driver allowance ({formatINR(estimateBreakdown.driverAllowanceRate)}
                          /day &times; {estimateBreakdown.driverAllowanceUnits || 1})
                        </span>
                        <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                          {formatINR(estimateBreakdown.driverAllowance)}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Driver allowance</span>
                        <span className="shrink-0 font-medium text-[var(--nex-text-muted)]">Not configured</span>
                      </>
                    )}
                  </div>
                  {estimateBreakdown.nightCharge > 0 && (
                    <div className="flex justify-between gap-2 text-[var(--nex-text-muted)]">
                      <span>Night driving charge</span>
                      <span className="shrink-0 font-semibold text-[var(--nex-text)]">
                        {formatINR(estimateBreakdown.nightCharge)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2 border-t border-[var(--nex-border)] pt-2 text-sm font-bold text-[var(--nex-text)]">
                    <span>Estimated Total</span>
                    <span className="shrink-0">
                      {formatINR(estimateBreakdown.estimatedTotal)}
                    </span>
                  </div>
                  {Array.isArray(estimateBreakdown.excludedCharges) &&
                    estimateBreakdown.excludedCharges.length > 0 && (
                      <p className="text-[11px] text-[var(--nex-text-muted)]">
                        Payable separately at actuals:{" "}
                        {estimateBreakdown.excludedCharges.join(", ")}.
                      </p>
                    )}
                </div>

                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  disabled={submitting}
                  className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-sm font-extrabold tracking-[0.1em] text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:text-xs"
                >
                  {submitting && <Loader size="small" label="" />}
                  <span>
                    {submitting ? "CONFIRMING BOOKING..." : "CONFIRM BOOKING"}
                  </span>
                  {!submitting && <FiArrowRight size={16} />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
