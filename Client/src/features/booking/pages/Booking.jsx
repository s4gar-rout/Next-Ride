import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiDroplet,
  FiEdit2,
  FiInfo,
  FiMail,
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiSettings,
  FiUser,
  FiUsers,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";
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
    <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="text-white/60">Toll tax</span>
        <span className="text-right font-medium text-[#F8F0E5]">
          Payable at actual cost
        </span>
      </div>

      <div className="flex items-start justify-between gap-3">
        <span className="text-white/60">Parking</span>
        <span className="text-right font-medium text-[#F8F0E5]">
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
  const [step, setStep] = useState("form"); // "form" | "review" | "success"
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);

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
          error:
            error.response?.data?.message ||
            error.message ||
            "Unable to load selected vehicle details.",
        });
      });

    return () => controller.abort();
  }, [carId]);

  const loadingCar = Boolean(carId) && carState.carId !== carId;
  const car = carId && carState.carId === carId ? carState.data : null;
  const carError = carId && carState.carId === carId ? carState.error : "";

  const { driverCharge, isPriceNegotiable, priceNegotiationMessage } = useMemo(
    () => getOptionalCarPricingInfo(car),
    [car]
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

  const numericKm = Number(form.totalKm);
  const hasValidKm = Number.isFinite(numericKm) && numericKm >= 1;

  const estimatedBaseFare =
    hasValidRate && hasValidKm
      ? Number((numericKm * ratePerKm).toFixed(2))
      : null;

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

  const handleReview = (event) => {
    event.preventDefault();
    setApiError("");

    if (!car) {
      setApiError("Please select a valid available vehicle before continuing.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmSubmit = async () => {
    if (submittingRef.current || !car) return;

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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const fieldErrors = error.response?.data?.errors;

      if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
        const mapped = {};
        fieldErrors.forEach((item) => {
          if (item.field === "startDate") mapped.journeyDate = item.message;
          else if (item.field === "endDate") mapped.endDate = item.message;
          else if (item.field) mapped[item.field] = item.message;
        });

        if (Object.keys(mapped).length > 0) {
          setErrors((previous) => ({ ...previous, ...mapped }));
          setStep("form");
        }
      }

      setApiError(
        error.response?.data?.message ||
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
    "mt-2 h-11 w-full rounded-xl border border-white/15 bg-[#06132F] px-4 text-sm font-medium text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#80AFFF] focus:ring-2 focus:ring-[#80AFFF]/20";

  const readonlyInputClass =
    "mt-2 flex h-11 w-full items-center rounded-xl border border-white/10 bg-[#06132F]/60 px-4 text-sm font-medium text-white/80";

  const labelClass = "text-xs font-semibold text-[#F8F0E5]/90";

  const renderError = (field) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs font-medium text-red-300" role="alert">
        {errors[field]}
      </p>
    ) : null;

  // Customer-facing booking confirmation view (kept separate from internal DB status).
  if (step === "success" && submittedBooking) {
    return (
      <main className="min-h-screen bg-[#06132F] pb-20 pt-28 text-[#F8F0E5]">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-white/15 bg-[#082052] p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/30 bg-[#06132F] text-[#80AFFF]">
                <FiCheckCircle size={24} />
              </div>

              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#80AFFF]">
                  REQUEST RECEIVED
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                  Thank you for choosing NEXTRIDE!
                </h1>
              </div>
            </div>

            <p className="text-sm leading-6 text-white/80">
              Your booking request has been received successfully. Our team will
              contact you shortly to discuss the final fare and confirm your
              journey.
            </p>

            <div className="mt-6 space-y-3 rounded-xl border border-white/12 bg-[#06132F] p-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-white/55">Booking Reference</span>
                <span className="break-all text-right font-mono text-xs font-semibold text-[#F8F0E5]">
                  {submittedBooking._id}
                </span>
              </div>

              {car && (
                <div className="flex justify-between gap-4">
                  <span className="text-white/55">Selected Vehicle</span>
                  <span className="text-right font-semibold text-white">
                    {car.brand} {car.model}
                  </span>
                </div>
              )}

              <div className="flex justify-between gap-4">
                <span className="text-white/55">Trip Type</span>
                <span className="font-semibold text-white">
                  {formatTripType(submittedBooking.tripType)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-white/55">Pickup &amp; Drop</span>
                <span className="text-right font-semibold text-white">
                  {submittedBooking.pickupLocation} →{" "}
                  {submittedBooking.dropLocation}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-white/55">
                  {submittedBooking.tripType === "round-trip"
                    ? "Journey & Return Dates"
                    : "Journey Date"}
                </span>
                <span className="text-right font-semibold text-white">
                  {formatDisplayDate(submittedBooking.startDate)}
                  {submittedBooking.tripType === "round-trip" &&
                  submittedBooking.endDate
                    ? ` – ${formatDisplayDate(submittedBooking.endDate)}`
                    : ""}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-white/55">Estimated Distance</span>
                <span className="font-semibold text-white">
                  {Number(submittedBooking.totalKm).toLocaleString("en-IN")} km
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-white/12 pt-3">
                <span className="text-white/60">
                  Estimated Base Fare (
                  {formatCurrency(submittedBooking.pricePerKm)}/km)
                </span>
                <span className="text-lg font-bold text-[#F8F0E5]">
                  {formatCurrency(submittedBooking.totalPrice)}
                </span>
              </div>

              {driverCharge !== null && (
                <div className="flex justify-between gap-4 text-xs">
                  <span className="text-white/60">Driver charge</span>
                  <span className="font-semibold text-white">
                    {driverCharge === 0
                      ? "Included"
                      : formatCurrency(driverCharge)}
                  </span>
                </div>
              )}

              <AdditionalChargesNote />
            </div>

            {isPriceNegotiable && priceNegotiationMessage && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#80AFFF]/25 bg-[#06132F] px-4 py-3 text-xs leading-5 text-white/80">
                <FiInfo className="mt-0.5 shrink-0 text-[#80AFFF]" />
                <span>{priceNegotiationMessage}</span>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-white/60">
              Toll tax and parking charges are not included in the estimated
              base fare and are payable directly by the customer at actual cost.
              Our team will reach out to finalize your trip details.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/cars"
                className="flex h-11 flex-1 items-center justify-center rounded-xl bg-[#F8F0E5] px-5 text-xs font-extrabold tracking-wide text-[#082052] transition-colors hover:bg-white"
              >
                BROWSE CARS
              </Link>

              <Link
                to="/"
                className="flex h-11 flex-1 items-center justify-center rounded-xl border border-white/20 px-5 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-[#80AFFF]"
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
    <main className="min-h-screen bg-[#06132F] pb-20 pt-28 text-[#F8F0E5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <Link
            to={backToCarsUrl}
            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/65 transition-colors hover:text-[#80AFFF]"
          >
            <FiArrowLeft />
            BACK TO AVAILABLE CARS
          </Link>

          <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-[#80AFFF]">
            NEXTRIDE · BOOKING REQUEST
          </p>

          <h1 className="text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
            {step === "review"
              ? "Review your booking."
              : "Complete your booking."}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
            {step === "review"
              ? "Please review your vehicle, journey details, and fare breakdown before submitting your request."
              : "Confirm your journey details and contact number to submit your booking request."}
          </p>
        </div>

        {/* Loading state */}
        {loadingCar && (
          <div className="rounded-2xl border border-white/12 bg-[#082052] p-8 text-sm text-white/70">
            Loading your selected vehicle...
          </div>
        )}

        {/* Missing or invalid car error */}
        {!loadingCar && (!carId || carError || !car) && (
          <div className="rounded-2xl border border-white/12 bg-[#082052] p-8">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="mt-0.5 shrink-0 text-xl text-red-300" />
              <div>
                <h2 className="text-xl font-bold text-white">
                  {carId ? "Vehicle unavailable" : "No vehicle selected"}
                </h2>
                <p className="mt-2 text-sm text-white/65">
                  {carError ||
                    "Please choose an available vehicle from our fleet to continue."}
                </p>
              </div>
            </div>

            <Link
              to={backToCarsUrl}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#F8F0E5] px-5 text-xs font-extrabold tracking-wide text-[#082052] transition-colors hover:bg-white"
            >
              Explore available cars <FiArrowRight />
            </Link>
          </div>
        )}

        {/* Booking Form or Review */}
        {!loadingCar && !carError && car && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.5fr_0.85fr]">
            {/* Left column */}
            <div>
              {step === "form" ? (
                <form onSubmit={handleReview} noValidate className="space-y-6">
                  {/* Step 01: Journey Details */}
                  <section className="rounded-2xl border border-white/12 bg-[#082052] p-5 sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/25 bg-[#06132F] text-[#80AFFF]">
                        <FiMapPin size={18} />
                      </div>

                      <div>
                        <p className="text-[10px] font-bold tracking-[0.16em] text-[#80AFFF]">
                          STEP 01
                        </p>
                        <h2 className="text-lg font-bold text-white">
                          Journey details
                        </h2>
                      </div>
                    </div>

                    <label className={labelClass}>Trip type</label>

                    <div className="mt-2.5 grid grid-cols-2 gap-3">
                      {[
                        { value: "one-way", label: "One Way" },
                        { value: "round-trip", label: "Round Trip" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleTripTypeChange(option.value)}
                          className={`h-11 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                            form.tripType === option.value
                              ? "border-[#80AFFF] bg-[#06132F] text-[#F8F0E5]"
                              : "border-white/15 bg-[#06132F]/50 text-white/65 hover:border-white/30"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                    {renderError("tripType")}

                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                          <FiCalendar className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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
                            <FiCalendar className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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
                            <span className="font-normal text-white/45">
                              (Optional)
                            </span>
                          </label>
                          <div className="relative">
                            <FiClock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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
                            <span className="font-normal text-white/45">
                              (Optional)
                            </span>
                          </label>
                          <div className="relative">
                            <FiClock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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
                          <FiNavigation className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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
                  </section>

                  {/* Step 02: Customer Details */}
                  <section className="rounded-2xl border border-white/12 bg-[#082052] p-5 sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/25 bg-[#06132F] text-[#80AFFF]">
                        <FiUser size={18} />
                      </div>

                      <div>
                        <p className="text-[10px] font-bold tracking-[0.16em] text-[#80AFFF]">
                          STEP 02
                        </p>
                        <h2 className="text-lg font-bold text-white">
                          Your details
                        </h2>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <span className={labelClass}>Full name</span>
                        <div className={readonlyInputClass}>
                          <FiUser className="mr-3 shrink-0 text-[#80AFFF]" />
                          <span className="truncate">
                            {user?.name || "Account name"}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className={labelClass}>Email address</span>
                        <div className={readonlyInputClass}>
                          <FiMail className="mr-3 shrink-0 text-[#80AFFF]" />
                          <span className="truncate">
                            {user?.email || "Account email"}
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="phone" className={labelClass}>
                          Contact mobile number
                        </label>
                        <div className="relative">
                          <FiPhone className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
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

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="specialInstructions"
                          className={labelClass}
                        >
                          Special instructions{" "}
                          <span className="font-normal text-white/45">
                            (Optional)
                          </span>
                        </label>
                        <textarea
                          id="specialInstructions"
                          name="specialInstructions"
                          rows={3}
                          maxLength={500}
                          value={form.specialInstructions}
                          onChange={updateField}
                          placeholder="Any additional information for your journey..."
                          className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#06132F] px-4 py-3 text-sm font-medium text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#80AFFF] focus:ring-2 focus:ring-[#80AFFF]/20"
                        />
                        {renderError("specialInstructions")}
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-white/55">
                      Name and email are taken from your signed-in NEXTRIDE
                      account.
                    </p>
                  </section>

                  {apiError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-300/35 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-200"
                    >
                      <FiAlertCircle className="mt-0.5 shrink-0" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#F8F0E5] px-6 text-xs font-extrabold tracking-[0.1em] text-[#082052] transition-colors hover:bg-white"
                  >
                    REVIEW BOOKING
                    <FiArrowRight size={16} />
                  </button>

                  <p className="text-center text-xs leading-5 text-white/55">
                    Our team will contact you shortly after submission to
                    discuss the final fare and confirm your journey.
                  </p>
                </form>
              ) : (
                /* Review Step */
                <section className="space-y-6 rounded-2xl border border-white/12 bg-[#082052] p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-5">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.18em] text-[#80AFFF]">
                        FINAL REVIEW
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-white">
                        Confirm booking details
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setStep("form");
                        setApiError("");
                      }}
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-[#80AFFF] disabled:opacity-50"
                    >
                      <FiEdit2 size={13} />
                      Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">Trip Type</p>
                      <p className="mt-1 font-semibold text-white">
                        {formatTripType(form.tripType)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">Estimated Distance</p>
                      <p className="mt-1 font-semibold text-white">
                        {Number(form.totalKm).toLocaleString("en-IN")} km
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">Pickup Location</p>
                      <p className="mt-1 font-semibold text-white">
                        {form.pickupLocation}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">Drop Location</p>
                      <p className="mt-1 font-semibold text-white">
                        {form.dropLocation}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">
                        {form.tripType === "round-trip"
                          ? "Journey & Return Dates"
                          : "Journey Date"}
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        {formatDisplayDate(form.journeyDate)}
                        {form.tripType === "round-trip" && form.endDate
                          ? ` – ${formatDisplayDate(form.endDate)}`
                          : ""}
                        {form.pickupTime ? ` at ${form.pickupTime}` : ""}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4">
                      <p className="text-xs text-white/50">Contact Number</p>
                      <p className="mt-1 font-semibold text-white">
                        {form.phone}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#06132F] p-4 sm:col-span-2">
                      <p className="text-xs text-white/50">Account</p>
                      <p className="mt-1 font-semibold text-white">
                        {user?.name} ·{" "}
                        <span className="font-normal text-white/75">
                          {user?.email}
                        </span>
                      </p>
                    </div>

                    {form.specialInstructions.trim() && (
                      <div className="rounded-xl border border-white/10 bg-[#06132F] p-4 sm:col-span-2">
                        <p className="text-xs text-white/50">
                          Special Instructions
                        </p>
                        <p className="mt-1 text-white/90">
                          {form.specialInstructions.trim()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Additional charges reminder before final submission */}
                  <div className="rounded-xl border border-white/12 bg-[#06132F] p-4">
                    <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#80AFFF]">
                      Payment Responsibility
                    </p>
                    <p className="text-xs leading-5 text-white/75">
                      Toll tax and parking charges are excluded from the
                      estimated base fare and are payable directly by the
                      customer at actual cost.
                    </p>
                  </div>

                  {apiError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-300/35 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-200"
                    >
                      <FiAlertCircle className="mt-0.5 shrink-0" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("form");
                        setApiError("");
                      }}
                      disabled={submitting}
                      className="flex h-12 items-center justify-center rounded-xl border border-white/20 px-6 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-[#80AFFF] disabled:opacity-50 sm:w-44"
                    >
                      BACK TO EDIT
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmSubmit}
                      disabled={submitting}
                      className="flex h-12 flex-1 items-center justify-center gap-3 rounded-xl bg-[#F8F0E5] px-6 text-xs font-extrabold tracking-[0.1em] text-[#082052] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting
                        ? "SUBMITTING REQUEST..."
                        : "CONFIRM & SUBMIT REQUEST"}
                      {!submitting && <FiArrowRight size={16} />}
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* Right column: Sticky Booking Summary */}
            <aside className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#082052]">
                <div className="border-b border-white/12 p-5 sm:p-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#80AFFF]">
                    YOUR SELECTION
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold text-white">
                    Booking summary
                  </h2>
                </div>

                <div className="relative h-48 overflow-hidden bg-[#06132F]">
                  {image ? (
                    <img
                      src={image}
                      alt={`${car.brand} ${car.model}`}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-white/40">
                      Vehicle image unavailable
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/70 to-transparent" />
                  <span className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-[#06132F]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F8F0E5]">
                    {car.category}
                  </span>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {car.brand} {car.model}
                    </h3>
                    <p className="mt-1 text-xs text-white/55">
                      Chauffeur-driven vehicle
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-white/65">
                    <span className="flex items-center gap-1.5">
                      <FiUsers className="text-[#80AFFF]" />
                      {car.seatingCapacity || "—"} Seats
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiDroplet className="text-[#80AFFF]" />
                      {car.fuelType || "—"}
                    </span>
                    {car.transmission && (
                      <span className="flex items-center gap-1.5">
                        <FiSettings className="text-[#80AFFF]" />
                        {car.transmission}
                      </span>
                    )}
                  </div>

                  {/* Pricing breakdown */}
                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#06132F] p-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-white/60">
                        {formatTripType(form.tripType)} Rate
                      </span>
                      <span className="font-semibold text-white">
                        {hasValidRate
                          ? `${formatCurrency(ratePerKm)}/km`
                          : "Not available"}
                      </span>
                    </div>

                    <div className="flex justify-between text-xs">
                      <span className="text-white/60">Estimated Distance</span>
                      <span className="font-semibold text-white">
                        {hasValidKm
                          ? `${numericKm.toLocaleString("en-IN")} km`
                          : "—"}
                      </span>
                    </div>

                    {driverCharge !== null && (
                      <div className="flex justify-between text-xs">
                        <span className="text-white/60">Driver charge</span>
                        <span className="font-semibold text-white">
                          {driverCharge === 0
                            ? "Included"
                            : formatCurrency(driverCharge)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-[11px] text-white/60">
                        Estimated Base Fare
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#F8F0E5]">
                        {estimatedBaseFare !== null
                          ? formatCurrency(estimatedBaseFare)
                          : "—"}
                      </p>
                      <p className="mt-1.5 text-[10px] leading-4 text-white/55">
                        Calculated from rate per kilometre and estimated
                        distance. Final fare will be discussed and confirmed by
                        our team.
                      </p>
                    </div>

                    {/* Toll tax & parking kept strictly separate from estimated base fare */}
                    <AdditionalChargesNote />
                  </div>

                  {/* Shown only when backend car data explicitly enables negotiation */}
                  {isPriceNegotiable && priceNegotiationMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#80AFFF]/25 bg-[#06132F]/80 p-3 text-xs leading-5 text-white/80">
                      <FiInfo className="mt-0.5 shrink-0 text-[#80AFFF]" />
                      <span>{priceNegotiationMessage}</span>
                    </div>
                  )}

                  <div className="flex gap-2.5 rounded-xl border border-[#80AFFF]/20 bg-[#06132F]/70 p-3">
                    <FiCheckCircle className="mt-0.5 shrink-0 text-[#80AFFF]" />
                    <p className="text-[11px] leading-5 text-white/70">
                      Our team will contact you shortly to discuss the final
                      fare and confirm your journey.
                    </p>
                  </div>

                  <Link
                    to={backToCarsUrl}
                    className="block text-center text-xs font-semibold text-[#80AFFF] transition-colors hover:text-white"
                  >
                    Change vehicle
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
