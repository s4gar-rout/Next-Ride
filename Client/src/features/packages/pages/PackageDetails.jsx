import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiClock,
  FiCompass,
  FiMapPin,
} from "react-icons/fi";
import { LuCarFront } from "react-icons/lu";
import { getLocalPackageById } from "../../../services/localPackage.service";
import { getTourPackageById } from "../../../services/package.service";
import formatINR from "../../../lib/formatCurrency";

export default function PackageDetails() {
  const { id } = useParams();
  const [state, setState] = useState({
    requestId: "",
    pkg: null,
    category: "",
    error: "",
  });

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    Promise.allSettled([
      getTourPackageById(id, controller.signal),
      getLocalPackageById(id, controller.signal),
    ]).then(([tourResult, localResult]) => {
      if (controller.signal.aborted) return;

      if (tourResult.status === "fulfilled" && tourResult.value?._id) {
        setState({
          requestId: id,
          pkg: tourResult.value,
          category: "Tour Package",
          error: "",
        });
        return;
      }

      if (localResult.status === "fulfilled" && localResult.value?._id) {
        setState({
          requestId: id,
          pkg: localResult.value,
          category: "Local Package",
          error: "",
        });
        return;
      }

      setState({
        requestId: id,
        pkg: null,
        category: "",
        error: "Package not found.",
      });
    });

    return () => controller.abort();
  }, [id]);

  const loading = Boolean(id) && state.requestId !== id;
  const pkg = loading ? null : state.pkg;
  const category = loading ? "" : state.category;
  const error = !id ? "Package not found." : loading ? "" : state.error;

  const availableCars = Array.isArray(pkg?.availableCars) ? pkg.availableCars : [];
  const prices = availableCars
    .map((entry) => Number(entry.packagePrice))
    .filter((p) => Number.isFinite(p) && p >= 0);
  const startingPrice = prices.length > 0 ? Math.min(...prices) : null;

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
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
          <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
            {pkg.image?.url && (
              <img
                src={pkg.image.url}
                alt={pkg.packageName}
                className="h-64 w-full object-cover sm:h-80"
              />
            )}
            <div className="p-5 sm:p-6">
              <span className="text-[11px] font-bold tracking-widest text-[#C7A979]">
                {category.toUpperCase()}
              </span>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                {pkg.packageName}
              </h1>

              {pkg.destination && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nex-focus-ring)]">
                  <FiCompass size={14} /> {pkg.destination}
                </p>
              )}

              {pkg.description && (
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--nex-text-muted)]">
                  {pkg.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-4 text-xs text-[var(--nex-text-muted)]">
                {pkg.duration && (
                  <span className="inline-flex items-center gap-1.5">
                    <FiClock size={14} /> {pkg.duration}
                  </span>
                )}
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
                {startingPrice !== null && (
                  <span className="font-bold text-[var(--nex-text)]">
                    Starting at {formatINR(startingPrice)}
                  </span>
                )}
              </div>

              {availableCars.length > 0 && (
                <div className="mt-5 border-t border-[var(--nex-border)] pt-4">
                  <h2 className="text-sm font-extrabold">
                    Available Vehicles &amp; Pricing
                  </h2>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {availableCars.map((entry) =>
                      entry.car ? (
                        <div
                          key={entry.car._id}
                          className="flex items-center justify-between rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3 text-xs"
                        >
                          <span className="inline-flex items-center gap-1.5 font-bold">
                            <LuCarFront size={14} className="shrink-0" /> {entry.car.brand} {entry.car.model}
                          </span>
                          <span className="font-extrabold">
                            {formatINR(entry.packagePrice)}
                          </span>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}

              <div className="mt-5 border-t border-[var(--nex-border)] pt-4 text-xs text-[var(--nex-text-muted)]">
                <p className="font-bold text-[var(--nex-text)]">
                  Inclusions &amp; Policies
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>Chauffeur-driven private vehicle</li>
                  {category === "Local Package" && (
                    <>
                      <li>Extra KM beyond {pkg.includedKm} km: {formatINR(pkg.extraKmRate)}/km</li>
                      <li>Extra hour beyond {pkg.durationHours} hrs: {formatINR(pkg.extraHourRate)}/hr</li>
                    </>
                  )}
                  <li>Toll tax, parking, and state permits (if applicable) payable at actuals</li>
                </ul>
              </div>

              <div className="mt-6">
                <Link
                  to={
                    category === "Local Package"
                      ? `/booking/local-package/${pkg._id}`
                      : `/booking/tour-package/${pkg._id}`
                  }
                  className="btn fx-4 inline-flex items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-6 py-3 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
                >
                  BOOK THIS PACKAGE <FiArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
