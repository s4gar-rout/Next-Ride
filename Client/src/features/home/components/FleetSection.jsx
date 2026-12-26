
import { useState } from "react";
import {
  FiAlertCircle,
  FiArrowUpRight,
  FiRefreshCw,
  FiTruck,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import useCars from "../../../hooks/useCars";

export default function FleetSection({ dark = true }) {
  const {
    cars,
    loading,
    error,
    refresh,
  } = useCars({ page: 1, limit: 6 });

  const [selected, setSelected] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const car = cars[selected];

  const sectionText = dark
    ? "text-slate-300"
    : "text-slate-600";

  const cardStyle = dark
    ? "border-white/10 bg-[#0D2450]"
    : "border-[#082052]/10 bg-[#EFE6D9]";

  const handleSelect = (index) => {
    setSelected(index);
    setImageFailed(false);
  };

  const handleRefresh = () => {
    setSelected(0);
    setImageFailed(false);
    refresh();
  };

  const carImage = car?.images?.find(
    (image) => image?.url
  )?.url;

  const price =
    car?.pricing?.oneWayPerKm ??
    car?.pricing?.roundTripPerKm;

  return (
    <section
      id="fleet"
      className={`scroll-mt-28 px-5 py-20 transition-colors duration-300 md:px-10 lg:py-28 ${
        dark ? "bg-[#06132F]" : "bg-[#F8F0E5]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#80AFFF]">
              TRAVEL IN COMFORT
            </p>

            <h2 className="text-4xl font-bold tracking-[-0.06em] sm:text-5xl">
              Choose your car.
            </h2>

            <p className={`mt-3 text-sm font-medium ${sectionText}`}>
              Comfort, space and style for every journey.
            </p>
          </div>

          <Link
            to="/cars"
            className="group flex w-fit items-center gap-2 text-sm font-bold transition hover:text-[#80AFFF]"
          >
            VIEW ALL CARS
            <FiArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div
            className={`grid min-h-[350px] animate-pulse overflow-hidden rounded-2xl border lg:grid-cols-[0.85fr_1.5fr] ${cardStyle}`}
            aria-label="Loading available cars"
          >
            <div className="space-y-6 p-7 md:p-10">
              <div className="h-3 w-28 rounded bg-slate-400/20" />
              <div className="h-10 w-3/4 rounded bg-slate-400/20" />
              <div className="h-10 w-32 rounded bg-slate-400/20" />
            </div>

            <div className="min-h-[280px] bg-slate-400/10 md:min-h-[450px]" />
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
              Unable to load our fleet
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-6 flex items-center gap-2 rounded-lg bg-[#246BCE] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#357FE8]"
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
            <FiTruck
              size={38}
              className="mb-5 text-[#80AFFF]"
            />

            <h3 className="text-xl font-bold">
              Our fleet is getting ready.
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              No vehicles are currently available. Please check
              back soon or contact our team for assistance.
            </p>

            <Link
              to="/contact"
              className="mt-6 rounded-lg border border-[#80AFFF]/40 px-5 py-3 text-sm font-bold text-[#80AFFF] transition hover:bg-[#80AFFF]/10"
            >
              CONTACT US
            </Link>
          </div>
        )}

        {/* Featured car */}
        {!loading && !error && car && (
          <>
            <div
              className={`grid overflow-hidden rounded-2xl border lg:grid-cols-[0.85fr_1.5fr] ${cardStyle}`}
            >
              <div className="flex flex-col justify-between p-7 md:p-10">
                <div aria-live="polite">
                  <p className="text-xs font-bold tracking-[0.18em] text-[#80AFFF]">
                    {car.category?.toUpperCase() || "NEXTRIDE VEHICLE"}
                  </p>

                  <h3 className="mt-8 text-4xl font-bold leading-tight tracking-[-0.06em]">
                    {car.brand} {car.model}
                  </h3>

                  <p
                    className={`mt-5 text-4xl font-bold ${
                      dark ? "text-white" : "text-[#082052]"
                    }`}
                  >
                    {price !== undefined && price !== null
                      ? `₹${Number(price).toLocaleString("en-IN")}`
                      : "Enquire"}

                    <span className="text-sm font-medium">
                      {" "}/ km
                    </span>
                  </p>

                  <p className={`mt-3 text-xs ${sectionText}`}>
                    {car.seatingCapacity
                      ? `${car.seatingCapacity} Seater`
                      : ""}

                    {car.fuelType ? ` • ${car.fuelType}` : ""}
                    {car.transmission ? ` • ${car.transmission}` : ""}
                  </p>
                </div>

                <Link
                  to="/cars"
                  className="group mt-10 flex items-center justify-between border-b border-current/20 pb-4 text-xs font-bold tracking-widest transition hover:text-[#80AFFF]"
                >
                  EXPLORE THIS CAR

                  <FiArrowUpRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>
              </div>

              <div className="relative min-h-[280px] overflow-hidden bg-[#0A1B3C] md:min-h-[450px]">
                {carImage && !imageFailed ? (
                  <img
                    key={`${car._id}-${carImage}`}
                    src={carImage}
                    alt={`${car.brand} ${car.model} - NEXTRIDE fleet`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImageFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700"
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

                <span className="absolute bottom-5 right-5 rounded-lg border border-white/15 bg-[#06132F]/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur-lg">
                  NEXTRIDE COLLECTION
                </span>
              </div>
            </div>

            {/* Vehicle selector */}
            {cars.length > 1 && (
              <div
                className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3"
                role="group"
                aria-label="Select a featured vehicle"
              >
                {cars.map((item, index) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => handleSelect(index)}
                    aria-pressed={selected === index}
                    className={`flex items-center justify-between border-b px-3 py-5 text-left text-sm font-semibold transition ${
                      selected === index
                        ? "border-[#80AFFF] text-[#80AFFF]"
                        : dark
                          ? "border-white/15 text-slate-300 hover:text-white"
                          : "border-[#082052]/15 text-slate-600 hover:text-[#082052]"
                    }`}
                  >
                    <span>
                      {item.brand} {item.model}
                    </span>

                    <FiArrowUpRight
                      className={
                        selected === index
                          ? "text-[#80AFFF]"
                          : "opacity-60"
                      }
                    />
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        <p
          className={`mt-5 text-xs leading-5 ${
            dark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          * Prices are based on the rates configured by NEXTRIDE.
          Final fare depends on your selected trip type and journey details.
        </p>
      </div>
    </section>
  );
}
