import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheckCircle,
  FiCompass,
  FiMapPin,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import usePageMeta from "../../../hooks/usePageMeta";

const WHY_CHOOSE = [
  {
    icon: FiShield,
    title: "Professional Chauffeurs",
    description:
      "Every ride on NEXTRIDES is chauffeur-driven, allowing you to focus on your work, family, or travel plans while an experienced driver handles the road.",
  },
  {
    icon: FiCheckCircle,
    title: "Transparent Pricing",
    description:
      "Estimated fares are calculated using configured vehicle per-km rates or fixed package prices before you submit your booking request.",
  },
  {
    icon: FiTruck,
    title: "Curated Vehicle Options",
    description:
      "Choose from available vehicles tailored for city errands, outstation trips, local sightseeing, and multi-day tour packages.",
  },
  {
    icon: FiCompass,
    title: "Convenient Booking Experience",
    description:
      "Dedicated flows for direct car bookings, local packages, and tour packages with live status tracking from your dashboard.",
  },
];

const SERVICES = [
  {
    title: "Direct Car Booking",
    description:
      "Book one-way or round-trip chauffeur-driven rides by selecting your preferred vehicle, route, and travel dates.",
    to: "/cars",
    cta: "Explore Vehicles",
  },
  {
    title: "Local Packages",
    description:
      "Hourly and kilometre-bound local packages ideal for city travel, meetings, and nearby sightseeing.",
    to: "/packages",
    cta: "View Local Packages",
  },
  {
    title: "Tour Packages",
    description:
      "Multi-day and day-trip tour packages to popular destinations with configured vehicle options and package pricing.",
    to: "/destinations",
    cta: "Explore Destinations",
  },
];

export default function About() {
  usePageMeta({
    title: "About Us",
    description:
      "Learn about NEXTRIDES, a chauffeur-driven travel and car rental platform serving Jharsuguda and nearby destinations.",
  });

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl space-y-10 sm:space-y-12">
        {/* A. Hero Section */}
        <section className="grid items-center gap-6 rounded-3xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8 lg:p-9">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              <FiMapPin size={13} /> ABOUT NEXTRIDES
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Travel Beyond the Ordinary.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--nex-text-muted)] sm:text-base">
              NEXTRIDES is a chauffeur-driven travel and car rental platform
              designed to make intercity rides, local packages, and destination
              tours simple, transparent, and comfortable.
            </p>
            <a
              href="#services"
              className="btn fx-4 mt-7 inline-flex h-12 items-center gap-2.5 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
            >
              EXPLORE OUR SERVICES <FiArrowRight size={15} />
            </a>
          </div>

          <div className="rounded-2xl border border-[var(--nex-border)] bg-[#082052] p-6 text-[#F8F0E5] sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#80AFFF]">
              CHAUFFEUR-DRIVEN TRAVEL
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Jharsuguda &amp; Regional Journeys
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              From short local packages to scenic multi-day tours across Odisha,
              every booking is reviewed and coordinated directly by our team.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                <p className="text-white/65">Service Mode</p>
                <p className="mt-1 font-bold">Chauffeur-Driven</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                <p className="text-white/65">Booking Types</p>
                <p className="mt-1 font-bold">Direct &amp; Packages</p>
              </div>
            </div>
          </div>
        </section>

        {/* B. Our Story & C. Our Mission */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-7">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              OUR STORY
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Built Around Real Regional Travel
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--nex-text-muted)]">
              NEXTRIDES serves travellers in and around Jharsuguda and nearby
              destinations with reliable chauffeur-driven vehicles. Whether you
              need a direct point-to-point ride, a fixed-hour local package, or
              a planned destination tour, our platform brings vehicle selection
              and booking management into one place.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-7">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              OUR MISSION
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Comfortable, Transparent &amp; Reliable
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--nex-text-muted)]">
              Our mission is to make every journey comfortable, convenient,
              transparent, and reliable—by showing clear vehicle options,
              authoritative fare estimates, and straightforward booking status
              updates from request to completion.
            </p>
          </div>
        </section>

        {/* D. Why Choose NEXTRIDES? */}
        <section>
          <div className="mb-5 sm:mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              WHY NEXTRIDES
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Why Choose NEXTRIDES?
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] text-[var(--nex-focus-ring)]">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[var(--nex-text-muted)]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* E. Our Services */}
        <section id="services" className="scroll-mt-28">
          <div className="mb-5 sm:mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              WHAT WE OFFER
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Our Services
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="flex flex-col rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6"
              >
                <h3 className="text-lg font-extrabold">{service.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--nex-text-muted)]">
                  {service.description}
                </p>
                <Link
                  to={service.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[var(--nex-focus-ring)] hover:underline"
                >
                  {service.cta.toUpperCase()} <FiArrowUpRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* F. Final CTA */}
        <section className="rounded-3xl bg-[#082052] p-6 text-center text-[#F8F0E5] sm:p-9">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            Your Next Journey Starts Here.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/75">
            Browse our available chauffeur-driven fleet or discover destinations
            and packages tailored to your trip.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/cars"
              className="btn fx-4 inline-flex h-12 items-center gap-2 rounded-xl bg-[#F8F0E5] px-6 text-xs font-extrabold tracking-wider text-[#082052]"
            >
              EXPLORE VEHICLES <FiArrowUpRight size={15} />
            </Link>
            <Link
              to="/destinations"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/25 px-6 text-xs font-extrabold tracking-wider text-[#F8F0E5] transition hover:bg-white/10"
            >
              EXPLORE DESTINATIONS <FiArrowUpRight size={15} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
