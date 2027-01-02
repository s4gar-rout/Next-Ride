import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight, FiCompass, FiMapPin } from "react-icons/fi";
import useDestinations from "../../../hooks/useDestinations";
import formatINR from "../../../lib/formatCurrency";

export default function Destinations() {
  const { destinations, loading, error, refresh } = useDestinations();

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 border-b border-[var(--nex-border)] pb-4">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-2 text-xs text-[var(--nex-text-muted)]">
            <Link to="/" className="hover:text-[var(--nex-focus-ring)] hover:underline">
              Home
            </Link>
            <span aria-hidden="true">→</span>
            <span className="font-semibold text-[var(--nex-text)]">Destinations</span>
          </nav>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
          >
            <FiArrowLeft size={14} />
            BACK TO HOME
          </Link>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Places worth exploring.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--nex-text-muted)]">
            Choose a destination to explore curated local and tour packages with chauffeur-driven comfort.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading destinations">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
              >
                <div className="h-52 w-full animate-pulse bg-[var(--nex-hover-bg)]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-28 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-6 w-2/3 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-8 text-center text-sm text-[var(--nex-badge-danger-text)]">
            <p>{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="mt-4 rounded-xl bg-[var(--nex-btn-bg)] px-5 py-2.5 text-xs font-bold text-[var(--nex-btn-text)] hover:bg-[var(--nex-btn-hover)]"
            >
              TRY AGAIN
            </button>
          </div>
        ) : !destinations.length ? (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-10 text-center">
            <p className="text-base font-semibold">No destinations available right now.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <Link
                key={dest.slug}
                to={dest.primaryBookingPath || `/destinations/${dest.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)]"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#082052]">
                  {dest.image?.url ? (
                    <img
                      src={dest.image.url}
                      alt={dest.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/40">
                      <FiCompass size={36} />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[var(--nex-focus-ring)]">
                    <FiMapPin size={11} /> {dest.region}
                  </span>
                  <h2 className="mt-1.5 text-xl font-extrabold">{dest.name}</h2>
                  {dest.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--nex-text-muted)]">
                      {dest.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-[var(--nex-border)] pt-4 text-xs">
                    <span className="font-semibold text-[var(--nex-text-muted)]">
                      {dest.totalPackages}{" "}
                      {dest.totalPackages === 1 ? "Package" : "Packages"}
                      {dest.startingPrice !== null && ` • From ${formatINR(dest.startingPrice)}`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-[var(--nex-focus-ring)]">
                      EXPLORE <FiArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
