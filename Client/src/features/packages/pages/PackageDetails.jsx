import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight, FiClock, FiMapPin } from "react-icons/fi";
import { getLocalPackages } from "../../../services/localPackage.service";
import { getTourPackages } from "../../../services/package.service";

export default function PackageDetails() {
  const { id } = useParams();
  const [pkg, setPkg] = useState(null);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [tourRes, localRes] = await Promise.all([
          getTourPackages({ page: 1, limit: 50 }).catch(() => null),
          getLocalPackages({ page: 1, limit: 50 }).catch(() => null),
        ]);
        const tours = Array.isArray(tourRes?.packages) ? tourRes.packages : [];
        const locals = Array.isArray(localRes?.packages) ? localRes.packages : [];

        const tour = tours.find((item) => item._id === id);
        if (tour && active) {
          setPkg(tour);
          setCategory("Tour Package");
          setLoading(false);
          return;
        }
        const local = locals.find((item) => item._id === id);
        if (local && active) {
          setPkg(local);
          setCategory("Local Package");
          setLoading(false);
          return;
        }
        if (active) setError("Package not found.");
      } catch {
        if (active) setError("Unable to load package details.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="min-h-screen bg-[var(--nex-bg)] px-5 pb-20 pt-28 text-[var(--nex-text)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
        >
          <FiArrowLeft size={14} />
          BACK TO PACKAGES
        </Link>

        {loading ? (
          <div
            className="mt-6 overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
            aria-busy="true"
            aria-label="Loading package details"
          >
            <div className="h-64 w-full animate-pulse bg-[var(--nex-hover-bg)] sm:h-80" />
            <div className="space-y-4 p-6 sm:p-8">
              <div className="h-3 w-28 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
              <div className="h-7 w-2/3 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
              <div className="h-11 w-48 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
            </div>
          </div>
        ) : error || !pkg ? (
          <div className="mt-6 rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-8 text-sm text-[var(--nex-badge-danger-text)]">
            {error || "Package not found."}
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
            {pkg.image?.url && (
              <img
                src={pkg.image.url}
                alt={pkg.title || pkg.packageName}
                className="h-64 w-full object-cover sm:h-80"
              />
            )}
            <div className="p-6 sm:p-8">
              <span className="text-[11px] font-bold tracking-widest text-[#C7A979]">
                {category.toUpperCase()}
              </span>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                {pkg.title || pkg.packageName}
              </h1>
              {pkg.description && (
                <p className="mt-3 text-sm leading-6 text-[var(--nex-text-muted)]">
                  {pkg.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-4 text-xs text-[var(--nex-text-muted)]">
                {pkg.durationHours && (
                  <span className="inline-flex items-center gap-1.5">
                    <FiClock size={14} /> {pkg.durationHours} hrs
                  </span>
                )}
                {pkg.includedKm && (
                  <span className="inline-flex items-center gap-1.5">
                    <FiMapPin size={14} /> {pkg.includedKm} km included
                  </span>
                )}
              </div>

              <div className="mt-8">
                <Link
                  to="/cars"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-6 py-3 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
                >
                  SELECT VEHICLE &amp; BOOK <FiArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
