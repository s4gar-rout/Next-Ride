import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight, FiClock, FiMapPin } from "react-icons/fi";
import { getLocalPackages } from "../../../services/localPackage.service";
import { getTourPackages } from "../../../services/package.service";

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDestination = (searchParams.get("destination") || "").trim();

  const [localPackages, setLocalPackages] = useState([]);
  const [tourPackages, setTourPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [localRes, tourRes] = await Promise.all([
          getLocalPackages({ page: 1, limit: 50 }),
          getTourPackages({ page: 1, limit: 50 }),
        ]);
        if (!active) return;
        setLocalPackages(Array.isArray(localRes?.packages) ? localRes.packages : []);
        setTourPackages(Array.isArray(tourRes?.packages) ? tourRes.packages : []);
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Unable to load packages. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const matchesDestination = (pkg) => {
    if (!selectedDestination) return true;
    const q = selectedDestination.toLowerCase();
    const fields = [
      pkg.packageName,
      pkg.title,
      pkg.destination,
      pkg.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return fields.includes(q);
  };

  const filteredLocal = localPackages.filter(matchesDestination);
  const filteredTour = tourPackages.filter(matchesDestination);
  const hasAny = filteredLocal.length > 0 || filteredTour.length > 0;

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--nex-border)] pb-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
            >
              <FiArrowLeft size={14} />
              BACK TO HOME
            </Link>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              {selectedDestination
                ? `Packages for ${selectedDestination}`
                : "All Chauffeur-Driven Packages"}
            </h1>
          </div>

          {selectedDestination && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="rounded-lg border border-[var(--nex-border)] px-4 py-2 text-xs font-semibold hover:bg-[var(--nex-hover-bg)]"
            >
              View All Destinations
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading packages">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
              >
                <div className="h-48 w-full animate-pulse bg-[var(--nex-hover-bg)]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-24 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-8 text-sm text-[var(--nex-badge-danger-text)]">
            {error}
          </div>
        ) : !hasAny ? (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-10 text-center">
            <p className="text-base font-semibold">
              No packages found{selectedDestination ? ` for "${selectedDestination}"` : ""}.
            </p>
            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Try viewing all available destinations or browse our fleet.
            </p>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-9">
            {filteredLocal.length > 0 && (
              <section>
                <h2 className="mb-4 text-xl font-bold">Local Packages</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredLocal.map((pkg) => (
                    <article
                      key={pkg._id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
                    >
                      {pkg.image?.url && (
                        <img
                          src={pkg.image.url}
                          alt={pkg.packageName}
                          className="h-48 w-full object-cover"
                        />
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <span className="text-[10px] font-bold tracking-widest text-[var(--nex-focus-ring)]">
                          LOCAL PACKAGE
                        </span>
                        <h3 className="mt-1 text-lg font-bold">{pkg.packageName}</h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[var(--nex-text-muted)]">
                          {pkg.description}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--nex-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <FiClock size={13} /> {pkg.durationHours} hrs
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FiMapPin size={13} /> {pkg.includedKm} km
                          </span>
                        </div>
                        <div className="mt-auto flex gap-2 pt-5">
                          <Link
                            to={`/packages/${pkg._id}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--nex-border)] px-3 py-2.5 text-xs font-bold tracking-wider hover:bg-[var(--nex-hover-bg)]"
                          >
                            DETAILS
                          </Link>
                          <Link
                            to={`/booking/local-package/${pkg._id}`}
                            className="btn fx-4 inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nex-btn-bg)] px-3 py-2.5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
                          >
                            BOOK NOW <FiArrowUpRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {filteredTour.length > 0 && (
              <section>
                <h2 className="mb-4 text-xl font-bold">Tour Packages</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTour.map((pkg) => (
                    <article
                      key={pkg._id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
                    >
                      {pkg.image?.url && (
                        <img
                          src={pkg.image.url}
                          alt={pkg.title || pkg.packageName}
                          className="h-48 w-full object-cover"
                        />
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <span className="text-[10px] font-bold tracking-widest text-[#C7A979]">
                          TOUR PACKAGE
                        </span>
                        <h3 className="mt-1 text-lg font-bold">
                          {pkg.title || pkg.packageName}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[var(--nex-text-muted)]">
                          {pkg.description}
                        </p>
                        <div className="mt-auto flex gap-2 pt-5">
                          <Link
                            to={`/packages/${pkg._id}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--nex-border)] px-3 py-2.5 text-xs font-bold tracking-wider hover:bg-[var(--nex-hover-bg)]"
                          >
                            DETAILS
                          </Link>
                          <Link
                            to={`/booking/tour-package/${pkg._id}`}
                            className="btn fx-4 inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nex-btn-bg)] px-3 py-2.5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
                          >
                            BOOK NOW <FiArrowUpRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
