import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  FiAlertCircle,
  FiArrowUpRight,
  FiRefreshCw,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import useCars from "../../../hooks/useCars";

function FleetCard({ car, dark }) {
  const [imageFailed, setImageFailed] = useState(false);
  const carImage = car?.images?.find((image) => image?.url)?.url;
  const price = car?.pricing?.oneWayPerKm ?? car?.pricing?.roundTripPerKm;

  const mutedText = dark ? "text-[#F8F0E5]/65" : "text-[#52627A]";
  const cardSurface = dark
    ? "border-white/10 bg-[#082052]/80 text-[#F8F0E5] hover:border-[#80AFFF]/35"
    : "border-[#082052]/12 bg-white text-[#082052] shadow-[0_6px_20px_rgba(8,32,82,0.04)] hover:border-[#2868C7]/40 hover:shadow-[0_12px_28px_rgba(8,32,82,0.08)]";

  return (
    <article
      className={`js-fleet-card group flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${cardSurface}`}
    >
      {/* Vehicle image */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden ${
          dark ? "bg-[#07152D]" : "bg-[#EEF2F6]"
        }`}
      >
        {carImage && !imageFailed ? (
          <img
            src={carImage}
            alt={`${car.brand} ${car.model} - NEXTRIDE fleet`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/50">
            <FiTruck size={28} />
            <span className="text-[11px] font-medium">
              Vehicle image unavailable
            </span>
          </div>
        )}
      </div>

      {/* Card content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div>
          <span
            className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
              dark
                ? "border-white/12 bg-white/[0.04] text-[#80AFFF]"
                : "border-[#082052]/12 bg-[#082052]/[0.04] text-[#2868C7]"
            }`}
          >
            {car.category || "Vehicle"}
          </span>

          <h3 className="mt-2.5 truncate text-lg font-bold tracking-[-0.02em]">
            {car.brand} {car.model}
          </h3>
        </div>

        <div
          className={`mt-3 flex items-baseline justify-between gap-2 border-b pb-3.5 ${
            dark ? "border-white/10" : "border-[#082052]/10"
          }`}
        >
          <p className="text-base font-bold tracking-tight">
            {price !== undefined && price !== null
              ? `₹${Number(price).toLocaleString("en-IN")}`
              : "Enquire"}
            {price !== undefined && price !== null && (
              <span className={`text-xs font-normal ${mutedText}`}> / km</span>
            )}
          </p>

          {car.seatingCapacity && (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedText}`}
            >
              <FiUsers
                size={12}
                className={`shrink-0 ${dark ? "text-[#80AFFF]" : "text-[#2868C7]"}`}
              />
              {car.seatingCapacity} Seater
            </span>
          )}
        </div>

        <Link
          to={car?._id ? `/booking?carId=${encodeURIComponent(car._id)}` : "/cars"}
          className={`mt-auto inline-flex items-center justify-between pt-3.5 text-xs font-bold tracking-[0.12em] transition-colors ${
            dark
              ? "text-[#F8F0E5]/85 hover:text-[#80AFFF]"
              : "text-[#082052]/85 hover:text-[#2868C7]"
          }`}
        >
          <span>Book This</span>
          <FiArrowUpRight
            size={15}
            className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

export default function FleetSection({ dark = true }) {
  const { cars, loading, error, refresh } = useCars({ page: 1, limit: 4 });
  const gridRef = useRef(null);
  const animatedRef = useRef(false);

  const visibleCars = cars.slice(0, 4);

  const sectionText = dark ? "text-[#F8F0E5]/70" : "text-[#52627A]";
  const stateCardStyle = dark
    ? "border-white/10 bg-[#082052]/80 text-[#F8F0E5]"
    : "border-[#082052]/12 bg-white text-[#082052] shadow-[0_6px_20px_rgba(8,32,82,0.04)]";

  // Subtle GSAP staggered entrance when the grid enters the viewport
  useEffect(() => {
    const container = gridRef.current;
    if (!container || loading || error || visibleCars.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || animatedRef.current) return;

    let ctx = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        observer.disconnect();

        ctx = gsap.context(() => {
          const cards = container.querySelectorAll(".js-fleet-card");
          if (!cards.length) return;
          gsap.fromTo(
            cards,
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform",
            }
          );
        }, container);
      },
      { threshold: 0.15 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [loading, error, visibleCars.length]);

  return (
    <section
      id="fleet"
      className={`scroll-mt-28 bg-transparent px-4 py-12 transition-colors duration-300 sm:px-6 sm:py-16 md:px-10 lg:py-20 ${
        dark ? "text-[#F8F0E5]" : "text-[#082052]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">
        {/* Section Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-end">
          <div>
            <p
              className={`mb-2.5 text-xs font-bold tracking-[0.2em] ${
                dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
            >
              TRAVEL IN COMFORT
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              Choose your car.
            </h2>

            <p className={`mt-2.5 text-sm font-medium ${sectionText}`}>
              Comfort, space and style for every journey.
            </p>
          </div>

          <Link
            to="/cars"
            className={`group flex w-fit items-center gap-2 text-sm font-bold transition ${
              dark
                ? "text-[#F8F0E5] hover:text-[#80AFFF]"
                : "text-[#082052] hover:text-[#2868C7]"
            }`}
          >
            VIEW ALL CARS
            <FiArrowUpRight className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`animate-pulse overflow-hidden rounded-xl border ${stateCardStyle}`}
              >
                <div className="aspect-[16/10] bg-current/10" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-16 rounded bg-current/15" />
                  <div className="h-5 w-3/4 rounded bg-current/15" />
                  <div className="h-4 w-1/2 rounded bg-current/10" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            className={`flex min-h-[240px] flex-col items-center justify-center rounded-xl border p-8 text-center ${stateCardStyle}`}
            role="alert"
          >
            <FiAlertCircle size={30} className="mb-3 text-[#80AFFF]" />
            <h3 className="text-lg font-bold">Unable to load our fleet</h3>
            <p className={`mt-1.5 max-w-md text-sm ${sectionText}`}>{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="mt-5 flex min-h-10 items-center gap-2 rounded-lg bg-[#2868C7] px-5 py-2.5 text-xs font-bold tracking-wider text-white transition hover:bg-[#1C4E9C]"
            >
              <FiRefreshCw size={14} />
              TRY AGAIN
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && visibleCars.length === 0 && (
          <div
            className={`flex min-h-[240px] flex-col items-center justify-center rounded-xl border p-8 text-center ${stateCardStyle}`}
          >
            <FiTruck size={34} className="mb-4 text-[#80AFFF]" />
            <h3 className="text-lg font-bold">Our fleet is getting ready.</h3>
            <p className={`mt-1.5 max-w-md text-sm ${sectionText}`}>
              No vehicles are currently available. Please check back soon or
              contact our team for assistance.
            </p>
            <Link
              to="/contact"
              className={`mt-5 rounded-lg border px-5 py-2.5 text-xs font-bold tracking-wider transition ${
                dark
                  ? "border-[#80AFFF]/40 text-[#80AFFF] hover:bg-[#80AFFF]/10"
                  : "border-[#082052]/25 text-[#082052] hover:bg-[#082052]/5"
              }`}
            >
              CONTACT US
            </Link>
          </div>
        )}

        {/* 4-Column Compact Vehicle Grid */}
        {!loading && !error && visibleCars.length > 0 && (
          <div
            ref={gridRef}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
          >
            {visibleCars.map((car) => (
              <FleetCard key={car._id} car={car} dark={dark} />
            ))}
          </div>
        )}

        <p
          className={`mt-5 text-xs leading-5 ${
            dark ? "text-[#F8F0E5]/55" : "text-[#52627A]"
          }`}
        >
          * Prices are based on the rates configured by NEXTRIDE. Final fare
          depends on your selected trip type and journey details.
        </p>
      </div>
    </section>
  );
}
