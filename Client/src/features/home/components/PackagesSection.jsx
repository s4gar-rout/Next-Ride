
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

  const startingPrice =
    prices.length > 0 ? Math.min(...prices) : null;

  const formattedPrice =
    startingPrice !== null
      ? `₹${startingPrice.toLocaleString("en-IN")}`
      : "Enquire";

  const carCount = availableCars.length;

  return (
    <article className="group relative isolate h-[460px] overflow-hidden rounded-[22px] bg-[#082052] shadow-xl shadow-[#082052]/10 transition duration-500 hover:-translate-y-1 hover:shadow-2xl sm:h-[490px]">

      {/* Background image */}
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`${item.packageName} - ${item.destination}`}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 -z-20 flex items-center justify-center bg-[#102D5D] text-white/50">
          <FiCompass size={48} />
        </div>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#06132F]/55 via-[#06132F]/20 to-[#06132F]/95" />

      {/* Top content */}
      <div className="absolute left-5 right-5 top-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#AFCBFF]">
            {item.destination?.toUpperCase()}
          </p>

          <h3 className="mt-3 max-w-[230px] text-3xl font-bold leading-[1.05] tracking-[-0.06em] text-white">
            {item.packageName}
          </h3>

          <p className="mt-3 max-w-[240px] text-xs font-medium leading-5 text-white/85">
            {item.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLiked((previous) => !previous)}
          aria-label={
            liked ? "Remove from favourites" : "Add to favourites"
          }
          aria-pressed={liked}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 backdrop-blur-xl transition ${
            liked
              ? "bg-white text-rose-500"
              : "bg-white/20 text-white hover:bg-white/40"
          }`}
        >
          <FiHeart
            size={18}
            className={liked ? "fill-current" : ""}
          />
        </button>
      </div>

      {/* Duration and price */}
      <div className="absolute bottom-[150px] left-5 text-white sm:bottom-[160px]">
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-white/85">
          <FiClock size={15} />
          {item.duration || "Duration on request"}
        </div>

        <p className="text-[11px] font-medium text-white/75">
          Starting package price
        </p>

        <h4 className="mt-0.5 text-3xl font-bold tracking-tight">
          {formattedPrice}
        </h4>

        {carCount > 0 && (
          <p className="mt-1 text-[10px] font-medium text-white/75">
            Available with {carCount} {carCount === 1 ? "car" : "cars"}
          </p>
        )}
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-3 left-3 right-3 rounded-[16px] border border-white/70 bg-[#FFFDF8]/95 p-3 shadow-xl backdrop-blur-2xl">
        <div className="mb-3 grid grid-cols-3 gap-1">
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#082052]">
            <FiTruck size={14} />
            <span>Private ride</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#082052]">
            <FiUserCheck size={14} />
            <span>With driver</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#082052]">
            <FiCompass size={14} />
            <span>Tour</span>
          </div>
        </div>

        <Link
          to="/packages"
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#082052] px-4 py-3.5 text-xs font-bold text-[#F8F0E5] transition hover:bg-[#164DA0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5795FF]"
        >
          VIEW PACKAGE
          <FiArrowRight size={16} />
        </Link>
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

  const sectionText = dark
    ? "text-slate-300"
    : "text-slate-600";

  const cardStyle = dark
    ? "border-white/10 bg-[#0D2450]"
    : "border-[#082052]/10 bg-[#EFE6D9]";

  return (
    <section
      id="packages"
      className={`scroll-mt-28 px-5 py-20 transition-colors duration-300 md:px-10 lg:py-28 ${
        dark
          ? "bg-[#0D2450] text-white"
          : "bg-[#EFE6D9] text-[#082052]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">

        {/* Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#5795FF]">
              MADE FOR YOUR JOURNEY
            </p>

            <h2 className="text-4xl font-bold tracking-[-0.06em] sm:text-5xl">
              Explore tour packages.
            </h2>

            <p className={`mt-3 max-w-lg text-sm font-medium leading-6 ${sectionText}`}>
              Discover beautiful destinations, choose your preferred
              car and enjoy comfortable chauffeur-driven journeys.
            </p>
          </div>

          <Link
            to="/packages"
            className={`group flex w-fit items-center gap-2 text-sm font-bold transition hover:text-[#5795FF] ${
              dark ? "text-white" : "text-[#082052]"
            }`}
          >
            VIEW ALL PACKAGES

            <FiArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading tour packages"
          >
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[460px] animate-pulse rounded-[22px] bg-slate-400/15 sm:h-[490px]"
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
            <FiAlertCircle
              size={32}
              className="mb-4 text-[#80AFFF]"
            />

            <h3 className="text-xl font-bold">
              Unable to load tour packages
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              {error}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-6 flex items-center gap-2 rounded-lg bg-[#246BCE] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357FE8]"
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
            <FiCompass
              size={38}
              className="mb-5 text-[#80AFFF]"
            />

            <h3 className="text-xl font-bold">
              New journeys are coming soon.
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              We are preparing our tour packages. Please check
              back soon for available journeys.
            </p>

            <Link
              to="/contact"
              className="mt-6 rounded-lg border border-[#80AFFF]/40 px-5 py-3 text-sm font-bold text-[#80AFFF] transition hover:bg-[#80AFFF]/10"
            >
              CONTACT US
            </Link>
          </div>
        )}

        {/* Package cards */}
        {!loading && !error && packages.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((item) => (
              <PackageCard
                key={item._id}
                item={item}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
