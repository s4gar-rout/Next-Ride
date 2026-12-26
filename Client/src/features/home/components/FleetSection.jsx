import { useState } from "react";
import {
  FiAlertCircle,
  FiArrowUpRight,
  FiRefreshCw,
  FiTruck,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import useCars from "../../../hooks/useCars";

function getSelectorGridClass(count) {
  if (count === 2) return "grid grid-cols-1 gap-2 sm:grid-cols-2";
  if (count === 3) return "grid grid-cols-1 gap-2 sm:grid-cols-3";
  if (count === 4) return "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4";
  return "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5";
}

export default function FleetSection({ dark = true }) {
  const {
    cars,
    loading,
    error,
    refresh,
  } = useCars({ page: 1, limit: 6 });

  const [selected, setSelected] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const safeSelected = selected < cars.length ? selected : 0;
  const car = cars[safeSelected];

  const sectionText = dark ? "text-[#F8F0E5]/70" : "text-[#082052]/70";

  const cardStyle = dark
    ? "border-white/12 bg-[#082052] text-[#F8F0E5]"
    : "border-[#082052]/12 bg-white text-[#082052]";

  const handleSelect = (index) => {
    if (index === safeSelected) return;
    setSelected(index);
    setImageFailed(false);
  };

  const handleRefresh = () => {
    setSelected(0);
    setImageFailed(false);
    refresh();
  };

  const carImage = car?.images?.find((image) => image?.url)?.url;

  const price =
    car?.pricing?.oneWayPerKm ?? car?.pricing?.roundTripPerKm;

  return (
    <section
      id="fleet"
      className={`scroll-mt-28 px-4 py-20 transition-colors duration-300 sm:px-6 md:px-10 lg:py-28 ${
        dark ? "bg-[#06132F] text-[#F8F0E5]" : "bg-[#F8F0E5] text-[#082052]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p
              className={`mb-3 text-xs font-bold tracking-[0.2em] ${
                dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
            >
              TRAVEL IN COMFORT
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
              Choose your car.
            </h2>

            <p className={`mt-3 text-sm font-medium ${sectionText}`}>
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
          <div
            className={`grid min-h-[360px] animate-pulse overflow-hidden rounded-2xl border lg:grid-cols-[0.85fr_1.5fr] ${cardStyle}`}
            aria-label="Loading available cars"
          >
            <div className="space-y-6 p-7 md:p-10">
              <div className="h-3 w-28 rounded bg-current/15" />
              <div className="h-10 w-3/4 rounded bg-current/15" />
              <div className="h-10 w-32 rounded bg-current/15" />
            </div>

            <div className="aspect-[16/10] bg-current/10 lg:aspect-auto lg:min-h-[440px]" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
            role="alert"
          >
            <FiAlertCircle size={32} className="mb-4 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">Unable to load our fleet</h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>{error}</p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-6 flex min-h-11 items-center gap-2 rounded-lg bg-[#2868C7] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1C4E9C]"
            >
              <FiRefreshCw size={15} />
              TRY AGAIN
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && cars.length === 0 && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
          >
            <FiTruck size={38} className="mb-5 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">Our fleet is getting ready.</h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              No vehicles are currently available. Please check back soon or
              contact our team for assistance.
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

        {/* Featured car */}
        {!loading && !error && car && (
          <>
            <div
              className={`grid overflow-hidden rounded-2xl border shadow-lg lg:grid-cols-[0.85fr_1.5fr] ${
                dark ? "shadow-black/20" : "shadow-[#082052]/5"
              } ${cardStyle}`}
            >
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                <div aria-live="polite">
                  <p
                    className={`text-xs font-bold tracking-[0.18em] ${
                      dark ? "text-[#80AFFF]" : "text-[#2868C7]"
                    }`}
                  >
                    {car.category?.toUpperCase() || "NEXTRIDE VEHICLE"}
                  </p>

                  <h3 className="mt-6 text-3xl font-bold leading-tight tracking-[-0.04em] sm:mt-8 sm:text-4xl">
                    {car.brand} {car.model}
                  </h3>

                  <p className="mt-5 text-3xl font-bold sm:text-4xl">
                    {price !== undefined && price !== null
                      ? `₹${Number(price).toLocaleString("en-IN")}`
                      : "Enquire"}

                    {price !== undefined && price !== null && (
                      <span className={`text-sm font-medium ${sectionText}`}>
                        {" "}
                        / km
                      </span>
                    )}
                  </p>

                  <p className={`mt-3 text-xs font-medium ${sectionText}`}>
                    {[
                      car.seatingCapacity ? `${car.seatingCapacity} Seater` : "",
                      car.fuelType || "",
                      car.transmission || "",
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>

                <Link
                  to="/cars"
                  className={`group mt-8 flex items-center justify-between border-b pb-4 text-xs font-bold tracking-widest transition lg:mt-10 ${
                    dark
                      ? "border-white/20 hover:border-[#80AFFF] hover:text-[#80AFFF]"
                      : "border-[#082052]/20 hover:border-[#2868C7] hover:text-[#2868C7]"
                  }`}
                >
                  EXPLORE THIS CAR
                  <FiArrowUpRight
                    size={17}
                    className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>

              <div className="relative aspect-[16/10] overflow-hidden bg-[#06132F] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[440px]">
                {carImage && !imageFailed ? (
                  <img
                    key={`${car._id}-${carImage}`}
                    src={carImage}
                    alt={`${car.brand} ${car.model} - NEXTRIDE fleet`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImageFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/60">
                    <FiTruck size={48} />
                    <span className="text-xs font-medium">
                      Vehicle image unavailable
                    </span>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06132F]/40 via-transparent to-transparent" />

                <span className="absolute bottom-4 right-4 rounded-lg border border-white/15 bg-[#082052]/85 px-3.5 py-2 text-[10px] font-semibold tracking-wider text-[#F8F0E5] sm:bottom-5 sm:right-5 sm:text-xs">
                  NEXTRIDE COLLECTION
                </span>
              </div>
            </div>

            {/* Vehicle selector */}
            {cars.length > 1 && (
              <div
                className={`mt-5 ${getSelectorGridClass(cars.length)}`}
                role="group"
                aria-label="Select a featured vehicle"
              >
                {cars.map((item, index) => {
                  const isActive = safeSelected === index;

                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => handleSelect(index)}
                      aria-pressed={isActive}
                      className={`flex min-h-14 min-w-0 items-center justify-between gap-3 border-b-2 px-3 py-4 text-left text-sm font-semibold transition-colors ${
                        isActive
                          ? dark
                            ? "border-[#80AFFF] text-[#80AFFF]"
                            : "border-[#082052] text-[#082052]"
                          : dark
                            ? "border-white/15 text-[#F8F0E5]/70 hover:border-white/40 hover:text-[#F8F0E5]"
                            : "border-[#082052]/15 text-[#082052]/65 hover:border-[#082052]/40 hover:text-[#082052]"
                      }`}
                    >
                      <span className="truncate">
                        {item.brand} {item.model}
                      </span>

                      <FiArrowUpRight
                        size={16}
                        className={`shrink-0 transition-opacity ${
                          isActive ? "opacity-100" : "opacity-50"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        <p
          className={`mt-6 text-xs leading-5 ${
            dark ? "text-[#F8F0E5]/55" : "text-[#082052]/60"
          }`}
        >
          * Prices are based on the rates configured by NEXTRIDE. Final fare
          depends on your selected trip type and journey details.
        </p>
      </div>
    </section>
  );
}
