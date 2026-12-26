
import { FiArrowDown, FiArrowUpRight } from "react-icons/fi";

export default function HeroSection({ dark = true }) {
  return (
    <section
      id="home"
      className={`nex-hero relative flex min-h-[760px] items-center justify-center overflow-hidden px-5 pb-32 pt-36 text-center transition-colors duration-500 md:min-h-[850px] lg:min-h-[900px] ${
        dark
          ? "bg-[#06132F] text-[#F8F0E5]"
          : "bg-[#F8F0E5] text-[#082052]"
      }`}
    >
      {/* Ambient background lights */}
      <div className="nex-glow nex-glow-one" />
      <div className="nex-glow nex-glow-two" />
      <div className="nex-glow nex-glow-three" />

      {/* Background grid */}
      <div
        className={`nex-grid ${dark ? "opacity-100" : "opacity-30"}`}
      />

      {/* Background lettermark */}
      <div
        className={`nex-lettermark ${
          dark
            ? "text-white/[0.035]"
            : "!text-[#082052]/[0.035]"
        }`}
        aria-hidden="true"
      >
        NR
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">

        {/* Eyebrow */}
        <div
          className={`mb-8 inline-flex items-center gap-3 rounded-full border px-5 py-2.5 backdrop-blur-xl transition-colors duration-500 ${
            dark
              ? "border-white/15 bg-white/[0.06] shadow-[0_8px_35px_rgba(0,0,0,0.15)]"
              : "border-[#082052]/10 bg-white/65 shadow-[0_8px_35px_rgba(8,32,82,0.07)]"
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#70A8FF] shadow-[0_0_14px_#70A8FF]" />

          <span
            className={`text-[10px] font-bold tracking-[0.22em] sm:text-xs ${
              dark ? "text-blue-100/85" : "text-[#2868C7]"
            }`}
          >
            PREMIUM CHAUFFEUR-DRIVEN TRAVEL
          </span>
        </div>

        {/* Main heading */}
        <h1
          className={`nex-hero-title text-[clamp(3rem,9vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.075em] ${
            dark ? "text-[#F8F0E5]" : "text-[#082052]"
          }`}
        >
          JHARSUGUDA'S
          <br />

          <span
            className={
              dark
                ? "nex-gradient-text"
                : "bg-gradient-to-r from-[#082052] via-[#2868C7] to-[#5795FF] bg-clip-text text-transparent"
            }
          >
            NEW WAY
          </span>

          <br />

          TO TRAVEL<span className="text-[#5795FF]">.</span>
        </h1>

        {/* Supporting text */}
        <p
          className={`mx-auto mt-8 max-w-xl text-sm font-medium leading-7 transition-colors duration-500 sm:text-base ${
            dark ? "text-blue-100/75" : "text-[#53647D]"
          }`}
        >
          Comfortable rides. Professional drivers.
          <br className="hidden sm:block" />
          Journeys made better.
        </p>

        {/* Main CTA */}
        <a
          href="#booking"
          className={`nex-hero-cta group mt-12 inline-flex items-center gap-4 rounded-xl px-7 py-4 text-xs font-bold tracking-[0.12em] transition-all duration-300 hover:-translate-y-1 ${
            dark
              ? "border border-white/15 bg-white/[0.08] text-white backdrop-blur-xl hover:border-[#70A8FF]/50 hover:bg-[#1C4C91]/60"
              : "border border-[#082052]/10 bg-[#082052] text-white shadow-[0_12px_35px_rgba(8,32,82,0.18)] hover:bg-[#164DA0]"
          }`}
        >
          PLAN YOUR JOURNEY

          <FiArrowUpRight
            size={17}
            className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </a>

        {/* Brand statement */}
        <div
          className={`mt-16 text-[10px] font-bold tracking-[0.25em] ${
            dark ? "text-blue-100/50" : "text-[#53647D]/70"
          }`}
        >
          YOUR JOURNEY, OUR PRIORITY
        </div>
      </div>

      {/* Bottom information */}
      <div className="absolute bottom-9 left-0 right-0 z-10 mx-auto flex max-w-[1450px] items-center justify-between px-6 md:px-10">
        <span
          className={`hidden text-[9px] font-bold tracking-[0.2em] sm:block ${
            dark ? "text-blue-100/50" : "text-[#53647D]/70"
          }`}
        >
          COMFORT IN EVERY MILE
        </span>

        <a
          href="#booking"
          className={`mx-auto flex items-center gap-3 text-[9px] font-bold tracking-[0.2em] transition hover:text-[#5795FF] sm:mx-0 ${
            dark ? "text-blue-100/70" : "text-[#082052]/70"
          }`}
        >
          SCROLL TO EXPLORE
          <FiArrowDown size={13} />
        </a>

        <span
          className={`hidden text-[9px] font-bold tracking-[0.2em] sm:block ${
            dark ? "text-blue-100/50" : "text-[#53647D]/70"
          }`}
        >
          TRAVEL WITH CONFIDENCE
        </span>
      </div>
    </section>
  );
}
