import { Link } from "react-router-dom";

import {
  FiUsers,
  FiDroplet,
  FiSettings,
  FiArrowUpRight,
} from "react-icons/fi";

function formatPrice(value) {
  const price = Number(value);

  if (!Number.isFinite(price) || price <= 0) {
    return "Enquire";
  }

  return `₹${price.toLocaleString("en-IN")}`;
}

export default function CarCard({ car }) {
  const image = car.images?.[0]?.url;

  const oneWayPrice = car.pricing?.oneWayPerKm;
  const roundTripPrice = car.pricing?.roundTripPerKm;

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A1B3B] transition-all duration-300 hover:-translate-y-1 hover:border-[#5795FF]/40 hover:shadow-[0_15px_45px_rgba(20,75,170,0.16)]">

      {/* Car Image */}
      <div className="relative h-[185px] overflow-hidden bg-[#10264D] sm:h-[195px]">
        {image ? (
          <img
            src={image}
            alt={`${car.brand} ${car.model}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/35">
            Image unavailable
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/65 via-transparent to-transparent" />

        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#06132F]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#BBD4FF] backdrop-blur-md">
          {car.category || "Premium"}
        </span>
      </div>

      {/* Car Details */}
      <div className="p-4">

        {/* Brand and Model */}
        <div className="mb-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#80AFFF]">
            {car.brand}
          </p>

          <h3 className="text-lg font-bold leading-tight text-[#F8F0E5]">
            {car.model}
          </h3>
        </div>

        {/* Specifications */}
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/[0.08] pb-4 text-[11px] text-white/55">

          <span className="flex items-center gap-1.5">
            <FiUsers className="text-[#80AFFF]" />
            {car.seatingCapacity || "—"} Seats
          </span>

          <span className="flex items-center gap-1.5">
            <FiDroplet className="text-[#80AFFF]" />
            {car.fuelType || "—"}
          </span>

          <span className="flex items-center gap-1.5">
            <FiSettings className="text-[#80AFFF]" />
            {car.transmission || "Not specified"}
          </span>

        </div>

        {/* Pricing */}
        <div className="mb-4 grid grid-cols-2 gap-2">

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5">
            <p className="mb-1 text-[10px] text-white/45">
              One Way
            </p>

            <p className="text-sm font-bold text-white">
              {formatPrice(oneWayPrice)}

              {Number(oneWayPrice) > 0 && (
                <span className="ml-0.5 text-[10px] font-normal text-white/45">
                  /km
                </span>
              )}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5">
            <p className="mb-1 text-[10px] text-white/45">
              Round Trip
            </p>

            <p className="text-sm font-bold text-white">
              {formatPrice(roundTripPrice)}

              {Number(roundTripPrice) > 0 && (
                <span className="ml-0.5 text-[10px] font-normal text-white/45">
                  /km
                </span>
              )}
            </p>
          </div>

        </div>

        {/* Enquiry Button */}
        <Link
          to="/#booking"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-xs font-bold text-white transition-all duration-300 hover:bg-[#397BFF] hover:shadow-[0_5px_20px_rgba(37,99,235,0.25)]"
        >
          Enquire Now
          <FiArrowUpRight size={15} />
        </Link>

      </div>
    </article>
  );
}