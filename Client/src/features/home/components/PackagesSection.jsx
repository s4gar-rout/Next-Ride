import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowRight,
  FiClock,
  FiCompass,
  FiHeart,
  FiRefreshCw,
  FiTruck,
  FiUserCheck,
} from "react-icons/fi";

import useTourPackages from "../../../hooks/useTourPackages";

function PackageCard({ item }) {
  const [liked, setLiked] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = item.image?.url;

  const availableCars = Array.isArray(item.availableCars)
    ? item.availableCars
    : [];

  const prices = availableCars
    .map((entry) => Number(entry.packagePrice))
    .filter((price) => Number.isFinite(price) && price >= 0);

  const startingPrice = prices.length > 0 ? Math.min(...prices) : null;

  const formattedPrice =
    startingPrice !== null
      ? `₹${startingPrice.toLocaleString("en-IN")}`
      : "Enquire";

  const carCount = availableCars.length;

  return (
    <article className="group relative isolate flex h-full min-h-[460px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#082052] p-4 shadow-lg shadow-[#082052]/15 transition-transform duration-300 hover:-translate-y-1 sm:min-h-[490px] sm:p-5">
      {/* Background image */}
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`${item.packageName} - ${item.destination}`}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 -z-20 flex items-center justify-center bg-[#082052] text-white/40">
          <FiCompass size={48} />
        </div>
      )}

      {/* Readability overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#06132F]/80 via-[#06132F]/35 to-[#06132F]/95" />

      {/* Top content */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#AFCBFF]">
            {item.destination?.toUpperCase()}
          </p>

          <h3 className="mt-2.5 text-2xl font-bold leading-[1.08] tracking-[-0.03em] text-[#F8F0E5] sm:text-3xl">
            {item.packageName}
          </h3>

          {item.description && (
            <p className="mt-2.5 line-clamp-3 max-w-[280px] text-xs font-medium leading-5 text-white/85 sm:text-[13px]">
              {item.description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setLiked((previous) => !previous)}
          aria-label={liked ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={liked}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition ${
            liked
              ? "border-white bg-white text-rose-500"
              : "border-white/30 bg-[#082052]/65 text-white hover:bg-white/25"
          }`}
        >
          <FiHeart size={18} className={liked ? "fill-current" : ""} />
        </button>
      </div>

      {/* Bottom group: price + action panel (no overlap via flex flow) */}
      <div className="mt-auto pt-8">
        <div className="mb-4 text-[#F8F0E5]">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white/90">
            <FiClock size={14} className="shrink-0 text-[#80AFFF]" />
            <span>{item.duration || "Duration on request"}</span>
          </div>

          <p className="text-[11px] font-medium text-white/75">
            Starting package price
          </p>

          <h4 className="mt-0.5 text-3xl font-bold tracking-tight">
            {formattedPrice}
          </h4>

          {carCount > 0 && (
            <p className="mt-1 text-[11px] font-medium text-white/80">
              Available with {carCount} {carCount === 1 ? "car" : "cars"}
            </p>
          )}
        </div>

        {/* Footer panel */}
        <div className="rounded-[16px] bg-white p-3 shadow-lg">
          <div className="mb-3 grid grid-cols-3 gap-1.5 text-[#082052]">
            <div className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-semibold sm:gap-1.5 sm:text-[11px]">
              <FiTruck size={13} className="shrink-0 text-[#2868C7]" />
              <span>Private ride</span>
            </div>

            <div className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-semibold sm:gap-1.5 sm:text-[11px]">
              <FiUserCheck size={13} className="shrink-0 text-[#2868C7]" />
              <span>With driver</span>
            </div>

            <div className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-semibold sm:gap-1.5 sm:text-[11px]">
              <FiCompass size={13} className="shrink-0 text-[#2868C7]" />
              <span>Tour</span>
            </div>
          </div>

          <Link
            to="/packages"
            className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-[#082052] px-4 py-3 text-xs font-bold tracking-wider text-[#F8F0E5] transition hover:bg-[#164DA0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5795FF]"
          >
            VIEW PACKAGE
            <FiArrowRight size={15} className="shrink-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PackagesSection({ dark = true }) {
  const {
    packages,
    loading,
    error,
    refresh,
  } = useTourPackages({ page: 1, limit: 3 });

  const sectionText = dark ? "text-[#F8F0E5]/70" : "text-[#082052]/70";

  const cardStyle = dark
    ? "border-white/12 bg-[#082052]"
    : "border-[#082052]/12 bg-white";

  return (
    <section
      id="packages"
      className={`scroll-mt-28 px-4 py-20 transition-colors duration-300 sm:px-6 md:px-10 lg:py-28 ${
        dark ? "bg-[#082052] text-[#F8F0E5]" : "bg-[#F8F0E5] text-[#082052]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">
        {/* Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p
              className={`mb-3 text-[10px] font-bold tracking-[0.2em] ${
                dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
            >
              MADE FOR YOUR JOURNEY
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
              Explore tour packages.
            </h2>

            <p
              className={`mt-3 max-w-lg text-sm font-medium leading-6 ${sectionText}`}
            >
              Discover beautiful destinations, choose your preferred car and
              enjoy comfortable chauffeur-driven journeys.
            </p>
          </div>

          <Link
            to="/packages"
            className={`group flex w-fit items-center gap-2 whitespace-nowrap text-sm font-bold transition ${
              dark
                ? "text-[#F8F0E5] hover:text-[#80AFFF]"
                : "text-[#082052] hover:text-[#2868C7]"
            }`}
          >
            VIEW ALL PACKAGES
            <FiArrowRight
              size={17}
              className="shrink-0 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading tour packages"
          >
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="min-h-[460px] animate-pulse rounded-[22px] bg-current/10 sm:min-h-[490px]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
            role="alert"
          >
            <FiAlertCircle size={32} className="mb-4 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">Unable to load tour packages</h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>{error}</p>

            <button
              type="button"
              onClick={refresh}
              className="mt-6 flex min-h-11 items-center gap-2 rounded-lg bg-[#2868C7] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1C4E9C]"
            >
              <FiRefreshCw size={15} />
              TRY AGAIN
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && packages.length === 0 && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
          >
            <FiCompass size={38} className="mb-5 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">
              New journeys are coming soon.
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              We are preparing our tour packages. Please check back soon for
              available journeys.
            </p>

            <Link
              to="/contact"
              className={`mt-6 rounded-lg border px-5 py-3 text-sm font-bold transition ${
                dark
                  ? "border-[#80AFFF]/40 text-[#80AFFF] hover:bg-[#80AFFF]/10"
                  : "border-[#082052]/25 text-[#082052] hover:bg-[#082052]/5"
              }`}
            >
              CONTACT US
            </Link>
          </div>
        )}

        {/* Package cards */}
        {!loading && !error && packages.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((item) => (
              <PackageCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
