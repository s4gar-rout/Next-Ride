import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowUpRight,
  FiClock,
  FiCompass,
  FiMapPin,
} from "react-icons/fi";
import { getDestinationBySlug } from "../../../services/destination.service";
import formatINR from "../../../lib/formatCurrency";
import LocalPackagesCarousel from "../../packages/components/LocalPackagesCarousel";

function getStartingPrice(pkg) {
  const prices = (pkg.availableCars || [])
    .map((entry) => Number(entry.packagePrice))
    .filter((price) => Number.isFinite(price) && price >= 0);
  return prices.length > 0 ? Math.min(...prices) : null;
}

function PackageDiscoveryCard({ pkg, type }) {
  const [imageFailed, setImageFailed] = useState(false);
  const startingPrice = getStartingPrice(pkg);
  const bookingPath =
    type === "local"
      ? `/booking/local-package/${pkg._id}`
      : `/booking/tour-package/${pkg._id}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
      <Link
        to={`/packages/${pkg._id}`}
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)]"
      >
        <div className="relative h-48 w-full overflow-hidden bg-[#082052]">
          {pkg.image?.url && !imageFailed ? (
            <img
              src={pkg.image.url}
              alt={pkg.packageName}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/40">
              <FiCompass size={32} />
            </div>
          )}
        </div>

        <div className="p-5 pb-3">
          <span
            className={`text-[10px] font-bold uppercase tracking-widest ${
              type === "local"
                ? "text-[var(--nex-focus-ring)]"
                : "text-[#C7A979]"
            }`}
          >
            {type === "local" ? "Local Package" : "Tour Package"}
          </span>
          <h3 className="mt-1 text-lg font-extrabold text-[var(--nex-text)]">
            {pkg.packageName}
          </h3>
          {pkg.description && (
            <p className="mt-2 line-clamp-2 text-sm text-[var(--nex-text-muted)]">
              {pkg.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--nex-text-muted)]">
            {type === "local" ? (
              <>
                <span className="inline-flex items-center gap-1">
                  <FiClock size={13} /> {pkg.durationHours} hrs
                </span>
                <span className="inline-flex items-center gap-1">
                  <FiMapPin size={13} /> {pkg.includedKm} km included
                </span>
              </>
            ) : (
              pkg.duration && (
                <span className="inline-flex items-center gap-1">
                  <FiClock size={13} /> {pkg.duration}
                </span>
              )
            )}
          </div>

          {startingPrice !== null && (
            <p className="mt-3 text-sm font-extrabold text-[var(--nex-text)]">
              Starting at {formatINR(startingPrice)}
            </p>
          )}
        </div>
      </Link>

      <div className="mt-auto flex gap-2 px-5 pb-5 pt-2">
        <Link
          to={`/packages/${pkg._id}`}
          className="inline-flex flex-1 items-center justify-center rounded-xl border border-[var(--nex-border)] px-3 py-2.5 text-xs font-bold tracking-wider hover:bg-[var(--nex-hover-bg)]"
        >
          VIEW DETAILS
        </Link>
        <Link
          to={bookingPath}
          className="btn fx-4 inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nex-btn-bg)] px-3 py-2.5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
        >
          BOOK THIS PACKAGE <FiArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}

export default function DestinationDetails() {
  const { slug } = useParams();
  const [retryKey, setRetryKey] = useState(0);
  const [heroFailed, setHeroFailed] = useState(false);

  const requestKey = `${slug || ""}:${retryKey}`;
  const [fetchState, setFetchState] = useState({
    requestKey: "",
    data: null,
    error: "",
  });

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    getDestinationBySlug(slug, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setFetchState({ requestKey, data, error: "" });
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setFetchState({
          requestKey,
          data: null,
          error:
            err?.response?.data?.message ||
            err?.message ||
            "Unable to load destination details.",
        });
      });

    return () => controller.abort();
  }, [slug, requestKey]);

  const loading = Boolean(slug) && fetchState.requestKey !== requestKey;
  const destination = loading ? null : fetchState.data?.destination || null;
  const localPackages = loading ? [] : fetchState.data?.localPackages || [];
  const tourPackages = loading ? [] : fetchState.data?.tourPackages || [];
  const error = !slug
    ? "Destination not found."
    : loading
      ? ""
      : fetchState.error;

  const directBookingPath = localPackages[0]
    ? `/booking/local-package/${localPackages[0]._id}`
    : tourPackages[0]
      ? `/booking/tour-package/${tourPackages[0]._id}`
      : "";

  if (!loading && !error && directBookingPath) {
    return <Navigate to={directBookingPath} replace />;
  }

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb & Back link */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--nex-text-muted)]"
        >
          <Link to="/" className="hover:text-[var(--nex-focus-ring)] hover:underline">
            Home
          </Link>
          <span aria-hidden="true">→</span>
          <Link
            to="/destinations"
            className="hover:text-[var(--nex-focus-ring)] hover:underline"
          >
            Destinations
          </Link>
          <span aria-hidden="true">→</span>
          <span className="font-semibold text-[var(--nex-text)]">
            {destination?.name || "Destination"}
          </span>
        </nav>

        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
        >
          <FiArrowLeft size={14} />
          BACK TO DESTINATIONS
        </Link>

        {loading ? (
          <div className="mt-6 space-y-8" aria-busy="true" aria-label="Loading destination">
            <div className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
              <div className="h-64 w-full animate-pulse bg-[var(--nex-hover-bg)] sm:h-80" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-32 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                <div className="h-8 w-1/2 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
                />
              ))}
            </div>
          </div>
        ) : error || !destination ? (
          <div className="mt-6 rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-8 text-center text-sm text-[var(--nex-badge-danger-text)]">
            <FiAlertCircle size={28} className="mx-auto mb-3" />
            <p className="font-semibold">{error || "Destination not found."}</p>
            <button
              type="button"
              onClick={() => setRetryKey((n) => n + 1)}
              className="mt-4 rounded-xl bg-[var(--nex-btn-bg)] px-5 py-2.5 text-xs font-bold text-[var(--nex-btn-text)] hover:bg-[var(--nex-btn-hover)]"
            >
              TRY AGAIN
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-8 sm:space-y-9">
            {/* Destination Hero */}
            <section className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
              <div className="relative h-64 w-full bg-[#082052] sm:h-80">
                {destination.image?.url && !heroFailed ? (
                  <img
                    src={destination.image.url}
                    alt={destination.name}
                    onError={() => setHeroFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/40">
                    <FiCompass size={48} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/85 via-[#06132F]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-[#F8F0E5] sm:p-6">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#80AFFF]">
                    <FiMapPin size={12} /> {destination.region}
                  </p>
                  <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {destination.name}
                  </h1>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {destination.description && (
                  <p className="max-w-3xl text-sm leading-6 text-[var(--nex-text-muted)]">
                    {destination.description}
                  </p>
                )}

                {Array.isArray(destination.highlights) &&
                  destination.highlights.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {destination.highlights.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[var(--nex-border)] bg-[var(--nex-bg)] px-3.5 py-1.5 text-xs font-semibold"
                        >
                          {item}
                        </span>
                      ))}
                      {destination.startingPrice !== null && (
                        <span className="rounded-full border border-[var(--nex-border)] bg-[var(--nex-bg)] px-3.5 py-1.5 text-xs font-semibold">
                          Packages from {formatINR(destination.startingPrice)}
                        </span>
                      )}
                    </div>
                  )}
              </div>
            </section>

            {/* Local Packages for this destination */}
            {localPackages.length === 0 ? (
              <section>
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-extrabold sm:text-2xl">
                    Local Packages
                  </h2>
                  <span className="text-xs font-semibold text-[var(--nex-text-muted)]">
                    0 packages
                  </span>
                </div>
                <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 text-sm text-[var(--nex-text-muted)]">
                  No local packages are currently configured for {destination.name}.
                </div>
              </section>
            ) : (
              <LocalPackagesCarousel packages={localPackages} />
            )}

            {/* Tour Packages for this destination */}
            <section>
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-extrabold sm:text-2xl">
                  Tour Packages
                </h2>
                <span className="text-xs font-semibold text-[var(--nex-text-muted)]">
                  {tourPackages.length}{" "}
                  {tourPackages.length === 1 ? "package" : "packages"}
                </span>
              </div>

              {tourPackages.length === 0 ? (
                <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 text-sm text-[var(--nex-text-muted)]">
                  No multi-day tour packages are currently configured for{" "}
                  {destination.name}.
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {tourPackages.map((pkg) => (
                    <PackageDiscoveryCard key={pkg._id} pkg={pkg} type="tour" />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
