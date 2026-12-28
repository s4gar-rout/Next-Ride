import { Link } from "react-router-dom";

import {
  FiUsers,
  FiDroplet,
  FiSettings,
  FiArrowUpRight,
} from "react-icons/fi";

import {
  buildJourneySearchParams,
  formatCurrency,
} from "../../booking/utils/journeyParams";

export default function CarCard({ car, journey = {} }) {
  const image = car.images?.[0]?.url;

  const oneWayPrice = car.pricing?.oneWayPerKm;
  const roundTripPrice = car.pricing?.roundTripPerKm;

  const selectedTripType = journey.tripType || "";
  const activeRate =
    selectedTripType === "round-trip" ? roundTripPrice : oneWayPrice;

  const km = Number(journey.totalKm);
  const hasEstimatedFare =
    Number.isFinite(km) &&
    km > 0 &&
    Number.isFinite(Number(activeRate)) &&
    Number(activeRate) > 0;

  const estimatedFare = hasEstimatedFare
    ? Number((km * Number(activeRate)).toFixed(2))
    : null;

  const bookingQuery = buildJourneySearchParams(journey, {
    carId: car._id,
  }).toString();

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[#80AFFF]/45">
      <div className="relative h-[185px] overflow-hidden bg-[var(--nex-bg)] sm:h-[195px]">
        {image ? (
          <img
            src={image}
            alt={`${car.brand} ${car.model}`}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[var(--nex-text-muted)]">
            Image unavailable
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/65 via-transparent to-transparent" />

        <span className="absolute left-3 top-3 rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--nex-text)]">
          {car.category || "Vehicle"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--nex-focus-ring)]">
            {car.brand}
          </p>

          <h3 className="text-lg font-bold leading-tight text-[var(--nex-text)]">
            {car.model}
          </h3>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--nex-border)] pb-4 text-[11px] text-[var(--nex-text-muted)]">
          <span className="flex items-center gap-1.5">
            <FiUsers className="shrink-0 text-[var(--nex-focus-ring)]" />
            {car.seatingCapacity || "—"} Seats
          </span>

          <span className="flex items-center gap-1.5">
            <FiDroplet className="shrink-0 text-[var(--nex-focus-ring)]" />
            {car.fuelType || "—"}
          </span>

          <span className="flex items-center gap-1.5">
            <FiSettings className="shrink-0 text-[var(--nex-focus-ring)]" />
            {car.transmission || "Not specified"}
          </span>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          <div
            className={`rounded-xl border p-2.5 ${
              selectedTripType === "one-way"
                ? "border-[#80AFFF]/60 bg-[var(--nex-bg)]"
                : "border-[var(--nex-border)] bg-[var(--nex-bg)]/55"
            }`}
          >
            <p className="mb-1 text-[10px] text-[var(--nex-text-muted)]">One Way</p>

            <p className="text-sm font-bold text-[var(--nex-text)]">
              {formatCurrency(oneWayPrice)}
              {Number(oneWayPrice) > 0 && (
                <span className="ml-0.5 text-[10px] font-normal text-[var(--nex-text-muted)]">
                  /km
                </span>
              )}
            </p>
          </div>

          <div
            className={`rounded-xl border p-2.5 ${
              selectedTripType === "round-trip"
                ? "border-[#80AFFF]/60 bg-[var(--nex-bg)]"
                : "border-[var(--nex-border)] bg-[var(--nex-bg)]/55"
            }`}
          >
            <p className="mb-1 text-[10px] text-[var(--nex-text-muted)]">Round Trip</p>

            <p className="text-sm font-bold text-[var(--nex-text)]">
              {formatCurrency(roundTripPrice)}
              {Number(roundTripPrice) > 0 && (
                <span className="ml-0.5 text-[10px] font-normal text-[var(--nex-text-muted)]">
                  /km
                </span>
              )}
            </p>
          </div>
        </div>

        {hasEstimatedFare && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] px-3 py-2 text-xs">
            <span className="text-[var(--nex-text-muted)]">
              Est. base fare ({km} km)
            </span>
            <span className="font-bold text-[var(--nex-text)]">
              {formatCurrency(estimatedFare)}
            </span>
          </div>
        )}

        {car.isPriceNegotiable && car.priceNegotiationMessage?.trim() && (
          <p className="mb-4 rounded-xl border border-[var(--nex-warning)]/30 bg-[var(--nex-warning)]/10 px-3 py-2 text-xs text-[var(--nex-warning)]">
            {car.priceNegotiationMessage.trim()}
          </p>
        )}

        <Link
          to={`/booking?${bookingQuery}`}
          className="mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-4 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
        >
          Book Now
          <FiArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
