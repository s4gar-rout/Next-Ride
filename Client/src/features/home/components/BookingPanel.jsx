
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiCalendar,
  FiNavigation,
  FiArrowRight,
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

  const fieldClass = `nex-booking-field min-w-0 rounded-xl border p-4 transition duration-300 ${
    dark
      ? "border-white/10 bg-white/[0.055] focus-within:border-blue-300/50 focus-within:bg-white/[0.09]"
      : "border-[#082052]/10 bg-white/70 focus-within:border-[#5795FF] focus-within:bg-white"
  }`;

  const labelClass = `mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] ${
    dark ? "text-blue-100/65" : "text-[#53647D]"
  }`;

  const inputClass = `w-full min-w-0 bg-transparent text-sm font-semibold outline-none ${
    dark
      ? "text-[#F8F0E5] placeholder:text-blue-100/35"
      : "text-[#082052] placeholder:text-[#53647D]/55"
  }`;

  return (
    <section
      id="booking"
      className="relative z-20 -mt-24 scroll-mt-28 px-4 pb-20 md:px-8"
    >
      <div
        className={`nex-booking-panel relative mx-auto max-w-[1350px] overflow-hidden rounded-[26px] border p-5 shadow-[0_30px_100px_rgba(0,0,0,0.25)] backdrop-blur-2xl transition-colors duration-300 md:p-8 lg:p-10 ${
          dark
            ? "border-white/15"
            : "border-[#082052]/10 !bg-[#F8F0E5] shadow-[#082052]/10"
        }`}
      >
        {/* Ambient lighting */}
        <div
          className={`pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full blur-[90px] ${
            dark ? "bg-blue-500/20" : "bg-blue-400/15"
          }`}
        />

        <div
          className={`pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full blur-[90px] ${
            dark ? "bg-indigo-500/15" : "bg-blue-300/10"
          }`}
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                className={`text-[10px] font-bold tracking-[0.2em] ${
                  dark ? "text-blue-300" : "text-[#2868C7]"
                }`}
              >
                START YOUR JOURNEY
              </span>

              <h2
                className={`mt-2 text-2xl font-bold tracking-tight md:text-3xl ${
                  dark ? "text-[#F8F0E5]" : "text-[#082052]"
                }`}
              >
                Where are we taking you?
              </h2>

              <p
                className={`mt-2 text-sm font-medium ${
                  dark ? "text-blue-100/55" : "text-[#53647D]"
                }`}
              >
                Your journey begins with a few details.
              </p>
            </div>

            <div
              className={`hidden items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold sm:flex ${
                dark
                  ? "border-white/10 bg-white/[0.05] text-blue-100/70"
                  : "border-[#082052]/10 bg-white/70 text-[#53647D]"
              }`}
            >
              <FiNavigation
                className={dark ? "text-blue-300" : "text-[#2868C7]"}
              />
              Chauffeur-driven rides
            </div>
          </div>

          {/* Booking form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* Pickup */}
              <div className={fieldClass}>
                <label htmlFor="pickup" className={labelClass}>
                  <FiMapPin
                    className={dark ? "text-blue-300" : "text-[#2868C7]"}
                  />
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
              <div className={fieldClass}>
                <label htmlFor="drop" className={labelClass}>
                  <FiMapPin
                    className={dark ? "text-blue-300" : "text-[#2868C7]"}
                  />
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
              <div className={fieldClass}>
                <label htmlFor="date" className={labelClass}>
                  <FiCalendar
                    className={dark ? "text-blue-300" : "text-[#2868C7]"}
                  />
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
                  className={inputClass}
                />
              </div>

              {/* Trip type */}
              <div className={fieldClass}>
                <label htmlFor="tripType" className={labelClass}>
                  TRIP TYPE
                </label>

                <select
                  id="tripType"
                  name="tripType"
                  value={form.tripType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="one-way" className="bg-[#082052] text-white">
                    One Way
                  </option>

                  <option
                    value="round-trip"
                    className="bg-[#082052] text-white"
                  >
                    Round Trip
                  </option>
                </select>
              </div>

              {/* Approximate distance */}
              <div className={fieldClass}>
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
                className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500"
              >
                {error}
              </p>
            )}

            {/* Footer */}
            <div className="mt-7 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <p
                className={`max-w-md text-xs font-medium leading-6 ${
                  dark ? "text-blue-100/50" : "text-[#53647D]"
                }`}
              >
                Booking confirmation is subject to company approval.
              </p>

              <button
                type="submit"
                className={`nex-booking-button flex w-full items-center justify-center gap-3 rounded-xl px-7 py-4 text-xs font-extrabold tracking-[0.1em] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(75,145,255,0.22)] sm:w-auto ${
                  dark
                    ? "bg-[#F8F0E5] text-[#082052] hover:bg-white"
                    : "bg-[#082052] text-white hover:bg-[#164DA0]"
                }`}
              >
                FIND YOUR RIDE
                <FiArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
