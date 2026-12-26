import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiCalendar,
  FiNavigation,
  FiArrowRight,
  FiChevronDown,
} from "react-icons/fi";

export default function BookingPanel({ dark = true }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    pickup: "",
    drop: "",
    date: "",
    tripType: "one-way",
    totalKm: "",
  });

  const [error, setError] = useState("");

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const pickup = form.pickup.trim();
    const drop = form.drop.trim();
    const totalKm = Number(form.totalKm);

    if (!pickup || !drop || !form.date || !form.tripType) {
      setError("Please complete all required fields.");
      return;
    }

    if (pickup.toLowerCase() === drop.toLowerCase()) {
      setError("Pickup and drop locations cannot be the same.");
      return;
    }

    if (form.date < minDate) {
      setError("Please select a valid future travel date.");
      return;
    }

    if (!Number.isFinite(totalKm) || totalKm <= 0) {
      setError("Please enter a valid distance greater than zero.");
      return;
    }

    const query = new URLSearchParams({
      pickup,
      drop,
      date: form.date,
      tripType: form.tripType,
      totalKm: String(totalKm),
    }).toString();

    navigate(`/cars?${query}`);
  };

  const fieldClass = `nex-booking-field flex min-w-0 flex-col justify-between rounded-xl border px-4 py-3.5 transition-colors duration-200 ${
    dark
      ? "border-white/15 bg-white/[0.06] hover:border-white/25 focus-within:border-[#80AFFF] focus-within:bg-white/[0.09]"
      : "border-[#082052]/15 bg-[#F8F0E5]/55 hover:border-[#082052]/30 focus-within:border-[#082052] focus-within:bg-white"
  }`;

  const labelClass = `mb-2 flex items-center gap-2 whitespace-nowrap text-[10px] font-bold leading-none tracking-[0.12em] ${
    dark ? "text-[#F8F0E5]/80" : "text-[#082052]/75"
  }`;

  const inputClass = `block h-8 w-full min-w-0 bg-transparent text-sm font-semibold leading-8 outline-none ${
    dark
      ? "text-[#F8F0E5] placeholder:text-[#F8F0E5]/50"
      : "text-[#082052] placeholder:text-[#082052]/45"
  }`;

  const iconClass = dark ? "shrink-0 text-[#80AFFF]" : "shrink-0 text-[#2868C7]";

  return (
    <section
      id="booking"
      className="relative z-20 -mt-14 scroll-mt-28 px-4 pb-16 sm:-mt-20 sm:px-6 md:px-8 md:pb-20"
    >
      <div
        className={`relative mx-auto max-w-[1350px] overflow-hidden rounded-[22px] border p-5 transition-colors duration-300 sm:rounded-[26px] sm:p-7 md:p-8 lg:p-10 ${
          dark
            ? "nex-booking-panel--dark border-white/15"
            : "nex-booking-panel--light border-[#082052]/12"
        }`}
      >
        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
          <div>
            <span
              className={`text-[10px] font-bold tracking-[0.2em] ${
                dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
            >
              START YOUR JOURNEY
            </span>

            <h2
              className={`mt-2 text-2xl font-bold tracking-[-0.03em] md:text-3xl ${
                dark ? "text-[#F8F0E5]" : "text-[#082052]"
              }`}
            >
              Where are we taking you?
            </h2>

            <p
              className={`mt-1.5 text-sm font-medium ${
                dark ? "text-[#F8F0E5]/70" : "text-[#082052]/65"
              }`}
            >
              Your journey begins with a few details.
            </p>
          </div>

          <div
            className={`hidden items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold sm:flex ${
              dark
                ? "border-white/15 bg-white/[0.06] text-[#F8F0E5]/85"
                : "border-[#082052]/12 bg-[#F8F0E5] text-[#082052]"
            }`}
          >
            <FiNavigation size={14} className={iconClass} />
            Chauffeur-driven rides
          </div>
        </div>

        {/* Booking form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 xl:grid-cols-5">
            {/* Pickup */}
            <div className={`${fieldClass} lg:col-span-2 xl:col-span-1`}>
              <label htmlFor="pickup" className={labelClass}>
                <FiMapPin size={14} className={iconClass} />
                PICKUP LOCATION
              </label>

              <input
                id="pickup"
                type="text"
                name="pickup"
                required
                maxLength={150}
                autoComplete="street-address"
                value={form.pickup}
                onChange={handleChange}
                placeholder="Enter pickup"
                className={inputClass}
              />
            </div>

            {/* Drop */}
            <div className={`${fieldClass} lg:col-span-2 xl:col-span-1`}>
              <label htmlFor="drop" className={labelClass}>
                <FiMapPin size={14} className={iconClass} />
                DROP LOCATION
              </label>

              <input
                id="drop"
                type="text"
                name="drop"
                required
                maxLength={150}
                value={form.drop}
                onChange={handleChange}
                placeholder="Enter destination"
                className={inputClass}
              />
            </div>

            {/* Travel date */}
            <div className={`${fieldClass} lg:col-span-2 xl:col-span-1`}>
              <label htmlFor="date" className={labelClass}>
                <FiCalendar size={14} className={iconClass} />
                TRAVEL DATE
              </label>

              <input
                id="date"
                type="date"
                name="date"
                required
                min={minDate}
                value={form.date}
                onChange={handleChange}
                className={`${inputClass} ${
                  dark ? "nex-date-input-dark" : "nex-date-input-light"
                }`}
              />
            </div>

            {/* Trip type */}
            <div className={`${fieldClass} lg:col-span-3 xl:col-span-1`}>
              <label htmlFor="tripType" className={labelClass}>
                TRIP TYPE
              </label>

              <div className="relative">
                <select
                  id="tripType"
                  name="tripType"
                  value={form.tripType}
                  onChange={handleChange}
                  className={`${inputClass} cursor-pointer appearance-none pr-7`}
                >
                  <option
                    value="one-way"
                    className={
                      dark
                        ? "bg-[#082052] text-[#F8F0E5]"
                        : "bg-white text-[#082052]"
                    }
                  >
                    One Way
                  </option>

                  <option
                    value="round-trip"
                    className={
                      dark
                        ? "bg-[#082052] text-[#F8F0E5]"
                        : "bg-white text-[#082052]"
                    }
                  >
                    Round Trip
                  </option>
                </select>

                <FiChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2 ${
                    dark ? "text-[#F8F0E5]/75" : "text-[#082052]/70"
                  }`}
                />
              </div>
            </div>

            {/* Approximate distance */}
            <div
              className={`${fieldClass} sm:col-span-2 lg:col-span-3 xl:col-span-1`}
            >
              <label htmlFor="totalKm" className={labelClass}>
                APPROX. DISTANCE
              </label>

              <input
                id="totalKm"
                type="number"
                name="totalKm"
                required
                min="1"
                max="10000"
                step="1"
                inputMode="numeric"
                value={form.totalKm}
                onChange={handleChange}
                placeholder="Distance in KM"
                className={inputClass}
              />
            </div>
          </div>

          {/* Validation message */}
          {error && (
            <p
              role="alert"
              className={`mt-4 rounded-lg border px-4 py-3 text-sm font-medium ${
                dark
                  ? "border-red-300/35 bg-red-500/15 text-red-200"
                  : "border-red-400/40 bg-red-50 text-red-700"
              }`}
            >
              {error}
            </p>
          )}

          {/* Footer */}
          <div
            className={`mt-6 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:mt-7 sm:flex-row sm:items-center ${
              dark ? "border-white/15" : "border-[#082052]/12"
            }`}
          >
            <p
              className={`max-w-md text-xs font-medium leading-6 ${
                dark ? "text-[#F8F0E5]/65" : "text-[#082052]/65"
              }`}
            >
              Booking confirmation is subject to company approval.
            </p>

            <button
              type="submit"
              className={`nex-booking-button flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-7 py-3.5 text-xs font-extrabold tracking-[0.1em] transition-all duration-200 hover:-translate-y-0.5 sm:w-auto ${
                dark
                  ? "bg-[#F8F0E5] text-[#082052] hover:bg-white"
                  : "bg-[#082052] text-[#F8F0E5] hover:bg-[#164DA0]"
              }`}
            >
              FIND AVAILABLE CARS
              <FiArrowRight size={16} className="shrink-0" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
