import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  FiAlertCircle,
  FiCalendar,
  FiEdit2,
  FiMapPin,
  FiNavigation,
  FiRefreshCw,
} from "react-icons/fi";

import useCars from "../../../hooks/useCars";
import {
  formatDisplayDate,
  formatTripType,
  hasAnyJourneyParam,
  readJourneyParams,
} from "../../booking/utils/journeyParams";

import CarsHero from "../components/CarsHero";
import CarFilters from "../components/CarFilters";
import CarCard from "../components/CarCard";

export default function Cars() {
  const [searchParams] = useSearchParams();
  const journey = useMemo(() => readJourneyParams(searchParams), [searchParams]);
  const showJourneySummary = hasAnyJourneyParam(journey);

  const {
    cars = [],
    pagination,
    loading,
    error,
    refresh,
  } = useCars({
    page: 1,
    limit: 50,
  });

  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");

  // Filter and sort cars using applicable trip-type rate when selected.
  const filteredCars = useMemo(() => {
    let result = [...cars];
    const rateKey =
      journey.tripType === "round-trip" ? "roundTripPerKm" : "oneWayPerKm";

    if (category !== "All") {
      result = result.filter(
        (car) => car.category?.toLowerCase() === category.toLowerCase()
      );
    }

    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) =>
            Number(a.pricing?.[rateKey] || 0) -
            Number(b.pricing?.[rateKey] || 0)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) =>
            Number(b.pricing?.[rateKey] || 0) -
            Number(a.pricing?.[rateKey] || 0)
        );
        break;

      case "seating":
        result.sort(
          (a, b) =>
            Number(b.seatingCapacity || 0) - Number(a.seatingCapacity || 0)
        );
        break;

      default:
        break;
    }

    return result;
  }, [cars, category, sortBy, journey.tripType]);

  return (
    <main className="min-h-screen bg-transparent pb-12 pt-5 text-[var(--nex-text)] sm:pb-16 sm:pt-8 lg:pt-10">
      <CarsHero />

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--nex-focus-ring)]">
              NEXTRIDES COLLECTION
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {showJourneySummary ? "Available Cars for Your Journey" : "Our Fleet"}
            </h1>
          </div>

          {!loading && !error && (
            <p className="text-xs text-[var(--nex-text-muted)]">
              {filteredCars.length}{" "}
              {filteredCars.length === 1 ? "vehicle" : "vehicles"} available
              {pagination?.totalCars > cars.length
                ? ` (showing ${cars.length} of ${pagination.totalCars})`
                : ""}
            </p>
          )}
        </div>

        {/* Journey Summary */}
        {showJourneySummary && (
          <div className="mb-5 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-4 sm:mb-6 sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                {(journey.pickup || journey.drop) && (
                  <div className="flex items-center gap-2 font-semibold text-[var(--nex-text)]">
                    <FiMapPin size={15} className="shrink-0 text-[var(--nex-focus-ring)]" />
                    <span>{journey.pickup || "Pickup not set"}</span>
                    <span className="text-[var(--nex-text-muted)]">→</span>
                    <span>{journey.drop || "Drop not set"}</span>
                  </div>
                )}

                {journey.date && (
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--nex-text-muted)]">
                    <FiCalendar size={14} className="shrink-0 text-[var(--nex-focus-ring)]" />
                    <span>{formatDisplayDate(journey.date)}</span>
                  </div>
                )}

                {journey.tripType && (
                  <span className="rounded-full border border-[var(--nex-border)] bg-[var(--nex-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--nex-focus-ring)]">
                    {formatTripType(journey.tripType)}
                  </span>
                )}

                {journey.totalKm && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--nex-text-muted)]">
                    <FiNavigation size={13} className="shrink-0 text-[var(--nex-focus-ring)]" />
                    <span>{Number(journey.totalKm).toLocaleString("en-IN")} km est.</span>
                  </div>
                )}
              </div>

              <Link
                to="/#booking"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[var(--nex-border)] px-3.5 py-2 text-xs font-semibold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)]"
              >
                <FiEdit2 size={13} />
                Edit Journey
              </Link>
            </div>
          </div>
        )}

        {/* Filters */}
        <CarFilters
          category={category}
          setCategory={setCategory}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
              >
                <div className="h-[185px] bg-[var(--nex-hover-bg)]" />
                <div className="space-y-4 p-4">
                  <div className="h-4 w-1/3 rounded bg-[var(--nex-border)]" />
                  <div className="h-6 w-2/3 rounded bg-[var(--nex-border)]" />
                  <div className="h-12 rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-10 rounded bg-[var(--nex-border)]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-12 text-center">
            <FiAlertCircle className="mx-auto mb-3 text-2xl text-[var(--nex-error)]" />

            <h2 className="text-lg font-semibold text-[var(--nex-text)]">
              Unable to load vehicles
            </h2>

            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Something went wrong while fetching our fleet.
            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 py-3 text-xs font-bold text-[var(--nex-btn-text)] transition hover:bg-[var(--nex-btn-hover)]"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        )}

        {/* Empty API Response */}
        {!loading && !error && cars.length === 0 && (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] px-5 py-14 text-center">
            <h2 className="text-lg font-semibold text-[var(--nex-text)]">
              No vehicles available
            </h2>

            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Please check back later.
            </p>
          </div>
        )}

        {/* No Matching Filters */}
        {!loading && !error && cars.length > 0 && filteredCars.length === 0 && (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] px-5 py-14 text-center">
            <h2 className="text-lg font-semibold text-[var(--nex-text)]">
              No vehicles found
            </h2>

            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Try selecting another category.
            </p>

            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setSortBy("recommended");
              }}
              className="mt-5 rounded-xl border border-[var(--nex-border)] px-5 py-2.5 text-xs font-semibold text-[var(--nex-focus-ring)] transition hover:bg-[#80AFFF]/10"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Cars Grid */}
        {!loading && !error && filteredCars.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCars.map((car) => (
              <CarCard key={car._id} car={car} journey={journey} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
