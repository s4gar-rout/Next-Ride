import { FiArrowDown, FiArrowUpRight, FiPhone } from "react-icons/fi";
import useBusinessPhone from "../../../hooks/useBusinessPhone";

export default function HeroSection({ dark = true }) {
  const { telHref } = useBusinessPhone();
  return (
    <section
      id="home"
      className={`nex-hero flex min-h-[680px] flex-col justify-between overflow-hidden px-5 pb-24 pt-28 text-center transition-colors duration-300 sm:min-h-[760px] sm:pb-32 sm:pt-36 lg:min-h-[820px] ${dark
        ? "nex-hero--dark text-[#F8F0E5]"
        : "nex-hero--light text-[#082052]"
        }`}
    >
      {/* Subtle background grid */}
      <div
        className={`nex-grid ${dark ? "opacity-60" : "opacity-25"}`}
        aria-hidden="true"
      />

      {/* Subtle background lettermark */}
      <div
        className={`nex-lettermark ${dark ? "text-white/[0.03]" : "text-[#082052]/[0.035]"
          }`}
        aria-hidden="true"
      >
        NR
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center py-8 sm:py-12">
        {/* Eyebrow */}
        <div
          className={`mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full border px-4 py-2 transition-colors duration-300 sm:mb-8 sm:px-5 sm:py-2.5 ${dark
            ? "border-white/15 bg-[#082052]/80"
            : "border-[#082052]/12 bg-white"
            }`}
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#80AFFF]" />

          <span
            className={`text-[10px] font-bold tracking-[0.18em] sm:text-xs sm:tracking-[0.22em] ${dark ? "text-[#F8F0E5]/90" : "text-[#082052]"
              }`}
          >
            ELEVATED TRAVEL EXPERIENCES
          </span>
        </div>

        {/* Main heading */}
        <h1
          className={`w-full text-[clamp(2.2rem,8.8vw,7.25rem)] font-extrabold leading-[0.98] tracking-[-0.04em] sm:tracking-[-0.05em] ${dark ? "text-[#F8F0E5]" : "text-[#082052]"
            }`}
        >
          JHARSUGUDA&apos;S
          <br />
          <span
            className={
              dark
                ? "nex-gradient-text"
                : "bg-gradient-to-r from-[#082052] via-[#1C4E9C] to-[#5795FF] bg-clip-text text-transparent"
            }
          >
            NEW WAY
          </span>
          <br />
          TO TRAVEL<span className="text-[#5795FF]">.</span>
        </h1>

        {/* Supporting text */}
        <p
          className={`mx-auto mt-6 max-w-xl text-sm font-medium leading-7 sm:mt-8 sm:text-base ${dark ? "text-[#F8F0E5]/80" : "text-[#082052]/75"
            }`}
        >
          Comfortable rides. Professional drivers.
          <br className="hidden sm:block" /> Journeys made better.
        </p>

        {/* Main CTAs */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:mt-11 sm:gap-4">
          <a
            href="#booking"
            className={`nex-hero-cta group inline-flex min-h-12 items-center gap-3 rounded-xl px-7 py-3.5 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 sm:px-8 sm:py-4 ${dark
              ? "bg-[#F8F0E5] text-[#082052] hover:bg-white"
              : "bg-[#082052] text-[#F8F0E5] hover:bg-[#164DA0]"
              }`}
          >
            PLAN YOUR JOURNEY
            <FiArrowUpRight
              size={17}
              className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>

          {telHref && (
            <a
              href={telHref}
              className={`inline-flex min-h-12 items-center gap-2.5 rounded-xl border px-7 py-3.5 text-xs font-bold tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 sm:px-8 sm:py-4 ${dark
                ? "border-white/25 bg-white/10 text-[#F8F0E5] hover:bg-white/15"
                : "border-[#082052]/25 bg-white/80 text-[#082052] hover:bg-white"
                }`}
            >
              <FiPhone size={15} className="shrink-0" />
              CALL NOW
            </a>
          )}
        </div>

        {/* Brand statement */}
        <p
          className={`mt-10 text-[10px] font-bold tracking-[0.22em] sm:mt-14 ${dark ? "text-[#F8F0E5]/55" : "text-[#082052]/60"
            }`}
        >
          YOUR JOURNEY, OUR PRIORITY
        </p>
      </div>

      {/* Bottom information bar (kept clear above overlapping BookingPanel) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1450px] items-center justify-between px-1 pt-6 sm:px-4 md:px-6">
        <span
          className={`hidden text-[10px] font-bold tracking-[0.2em] sm:block ${dark ? "text-[#F8F0E5]/55" : "text-[#082052]/60"
            }`}
        >
          COMFORT IN EVERY MILE
        </span>

        <a
          href="#booking"
          className={`mx-auto inline-flex items-center gap-2.5 text-[10px] font-bold tracking-[0.2em] transition-colors hover:text-[#5795FF] sm:mx-0 ${dark ? "text-[#F8F0E5]/75" : "text-[#082052]/75"
            }`}
        >
          SCROLL TO EXPLORE
          <FiArrowDown size={13} className="shrink-0" />
        </a>

        <span
          className={`hidden text-[10px] font-bold tracking-[0.2em] sm:block ${dark ? "text-[#F8F0E5]/55" : "text-[#082052]/60"
            }`}
        >
          TRAVEL WITH CONFIDENCE
        </span>
      </div>
    </section>
  );
}
