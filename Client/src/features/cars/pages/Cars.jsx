import { useMemo, useState } from "react";

import {
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";

import useCars from "../../../hooks/useCars";

import CarsHero from "../components/CarsHero";
import CarFilters from "../components/CarFilters";
import CarCard from "../components/CarCard";

export default function Cars() {
  const {
    cars = [],
    loading,
    error,
    refresh,
  } = useCars({
    page: 1,
    limit: 50,
  });

  const [category, setCategory] = useState("All");

  const [sortBy, setSortBy] = useState("recommended");

  // Filter and sort cars
  const filteredCars = useMemo(() => {
    let result = [...cars];

    if (category !== "All") {
      result = result.filter(
        (car) =>
          car.category?.toLowerCase() === category.toLowerCase()
      );
    }

    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) =>
            Number(a.pricing?.oneWayPerKm || 0) -
            Number(b.pricing?.oneWayPerKm || 0)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) =>
            Number(b.pricing?.oneWayPerKm || 0) -
            Number(a.pricing?.oneWayPerKm || 0)
        );
        break;

      case "seating":
        result.sort(
          (a, b) =>
            Number(b.seatingCapacity || 0) -
            Number(a.seatingCapacity || 0)
        );
        break;

      default:
        break;
    }

    return result;
  }, [cars, category, sortBy]);

  return (
    <main className="min-h-screen bg-[#06132F] pb-20 pt-28 text-[#F8F0E5]">

      <CarsHero />

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#80AFFF]">
              NEXTRIDE COLLECTION
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Our Fleet
            </h1>
          </div>

          {!loading && !error && (
            <p className="text-xs text-white/45">
              {filteredCars.length} vehicles available
            </p>
          )}

        </div>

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
                className="animate-pulse overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A1B3B]"
              >
                <div className="h-[185px] bg-white/[0.06]" />

                <div className="space-y-4 p-4">
                  <div className="h-4 w-1/3 rounded bg-white/10" />

                  <div className="h-6 w-2/3 rounded bg-white/10" />

                  <div className="h-12 rounded bg-white/[0.06]" />

                  <div className="h-10 rounded bg-white/10" />
                </div>
              </div>
            ))}

          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-12 text-center">

            <FiAlertCircle className="mx-auto mb-3 text-2xl text-red-300" />

            <h2 className="text-lg font-semibold text-white">
              Unable to load vehicles
            </h2>

            <p className="mt-2 text-sm text-white/50">
              Something went wrong while fetching our fleet.
            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#397BFF]"
            >
              <FiRefreshCw />
              Try Again
            </button>

          </div>
        )}

        {/* Empty API Response */}
        {!loading && !error && cars.length === 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0A1B3B] px-5 py-14 text-center">

            <h2 className="text-lg font-semibold text-white">
              No vehicles available
            </h2>

            <p className="mt-2 text-sm text-white/45">
              Please check back later.
            </p>

          </div>
        )}

        {/* No Matching Filters */}
        {!loading && !error && cars.length > 0 && filteredCars.length === 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0A1B3B] px-5 py-14 text-center">

            <h2 className="text-lg font-semibold text-white">
              No vehicles found
            </h2>

            <p className="mt-2 text-sm text-white/45">
              Try selecting another category.
            </p>

            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setSortBy("recommended");
              }}
              className="mt-5 rounded-xl border border-[#5795FF]/40 px-5 py-2.5 text-xs font-semibold text-[#A9C8FF] transition hover:bg-[#2563EB]/15"
            >
              Clear Filters
            </button>

          </div>
        )}

        {/* Cars Grid */}
        {!loading && !error && filteredCars.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {filteredCars.map((car) => (
              <CarCard
                key={car._id}
                car={car}
              />
            ))}

          </div>
        )}

      </section>
    </main>
  );
}