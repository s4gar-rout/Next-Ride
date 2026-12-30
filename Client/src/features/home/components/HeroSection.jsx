import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { FiArrowDown, FiArrowUpRight, FiPhone } from "react-icons/fi";
import useBusinessPhone from "../../../hooks/useBusinessPhone";

export default function HeroSection({ dark = true, revealReady = true }) {
  const { telHref } = useBusinessPhone();

  const heroRef = useRef(null);
  const gridRef = useRef(null);
  const headlineRef = useRef(null);
  const descRef = useRef(null);
  const ctaRef = useRef(null);
  const statementRef = useRef(null);
  const bottomBarRef = useRef(null);

  const callBtnRef = useRef(null);
  const callIconRef = useRef(null);
  const ringTlRef = useRef(null);
  const btnTweenRef = useRef(null);
  const hoveringRef = useRef(false);
  const hasPlayedIntroRef = useRef(false);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Kinetic 3-line GSAP headline reveal across mobile and desktop
  useLayoutEffect(() => {
    if (!revealReady || hasPlayedIntroRef.current || !heroRef.current) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      hasPlayedIntroRef.current = true;

      const lines = headlineRef.current?.querySelectorAll(".js-hero-line");
      const ctas = ctaRef.current?.querySelectorAll(".js-hero-cta");
      const tl = gsap.timeline({ defaults: { ease: "power2.out", force3D: true } });

      if (gridRef.current) {
        tl.fromTo(
          gridRef.current,
          { opacity: 0, scale: 1.04 },
          {
            opacity: dark ? 0.6 : 0.25,
            scale: 1,
            duration: 0.55,
            clearProps: "opacity,transform",
          },
          0
        );
      }

      if (lines && lines.length > 0) {
        tl.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.1,
            ease: "elastic.out(0.72, 0.74)",
            clearProps: "opacity,transform",
          },
          0.06
        );
      }

      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.42, clearProps: "opacity,transform" },
          0.42
        );
      }

      if (ctas && ctas.length > 0) {
        tl.fromTo(
          ctas,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.08,
            clearProps: "opacity,transform",
          },
          0.56
        );
      }

      const footerEls = [statementRef.current, bottomBarRef.current].filter(Boolean);
      if (footerEls.length > 0) {
        tl.fromTo(
          footerEls,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.06,
            clearProps: "opacity,transform",
          },
          0.7
        );
      }
    });

    return () => mm.revert();
  }, [revealReady, dark]);

  const triggerRing = useCallback(() => {
    const icon = callIconRef.current;
    if (!icon || prefersReducedMotion()) return;

    ringTlRef.current?.kill();
    ringTlRef.current = gsap
      .timeline()
      .to(icon, { rotation: -14, duration: 0.075, ease: "sine.inOut" })
      .to(icon, { rotation: 14, duration: 0.08, ease: "sine.inOut" })
      .to(icon, { rotation: -10, duration: 0.075, ease: "sine.inOut" })
      .to(icon, { rotation: 10, duration: 0.075, ease: "sine.inOut" })
      .to(icon, { rotation: -4, duration: 0.065, ease: "sine.inOut" })
      .to(icon, { rotation: 0, duration: 0.08, ease: "power2.out" });
  }, []);

  useEffect(() => {
    if (!telHref || prefersReducedMotion()) return;

    const intervalId = window.setInterval(() => {
      if (!hoveringRef.current && document.visibilityState === "visible") {
        triggerRing();
      }
    }, 6000);

    return () => {
      window.clearInterval(intervalId);
      ringTlRef.current?.kill();
      btnTweenRef.current?.kill();
    };
  }, [telHref, triggerRing]);

  const handleCallEnter = () => {
    hoveringRef.current = true;
    triggerRing();

    const btn = callBtnRef.current;
    if (!btn || prefersReducedMotion()) return;

    btnTweenRef.current?.kill();
    btnTweenRef.current = gsap.to(btn, {
      scale: 1.03,
      borderColor: dark ? "rgba(128, 175, 255, 0.55)" : "rgba(8, 32, 82, 0.45)",
      backgroundColor: dark ? "rgba(255, 255, 255, 0.16)" : "rgba(255, 255, 255, 1)",
      duration: 0.24,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleCallLeave = () => {
    hoveringRef.current = false;

    const btn = callBtnRef.current;
    if (!btn || prefersReducedMotion()) return;

    btnTweenRef.current?.kill();
    btnTweenRef.current = gsap.to(btn, {
      scale: 1,
      duration: 0.24,
      ease: "power2.out",
      clearProps: "borderColor,backgroundColor,transform",
      overwrite: "auto",
    });
  };

  const handleCallDown = () => {
    const btn = callBtnRef.current;
    if (!btn || prefersReducedMotion()) return;

    btnTweenRef.current?.kill();
    btnTweenRef.current = gsap.to(btn, {
      scale: 0.96,
      duration: 0.1,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleCallUp = () => {
    const btn = callBtnRef.current;
    if (!btn || prefersReducedMotion()) return;

    btnTweenRef.current?.kill();
    btnTweenRef.current = gsap.to(btn, {
      scale: hoveringRef.current ? 1.03 : 1,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className={`nex-hero flex min-h-[calc(100svh-56px)] flex-col justify-between overflow-hidden px-5 pb-24 pt-4 text-left transition-colors duration-300 sm:min-h-[calc(100svh+1rem)] sm:pb-24 sm:pt-8 sm:text-center ${dark
        ? "nex-hero--dark text-[#F8F0E5]"
        : "nex-hero--light text-[#082052]"
        }`}
    >
      {/* Subtle background grid */}
      <div
        ref={gridRef}
        className={`nex-grid ${dark ? "opacity-60" : "opacity-25"}`}
        aria-hidden="true"
      />

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center py-2 sm:items-center sm:py-5">
        {/* Main heading */}
        <h1
          ref={headlineRef}
          className={`w-full text-[clamp(2.25rem,10.8vw,6.25rem)] font-extrabold leading-[1.0] tracking-[-0.04em] sm:text-[clamp(2.45rem,11.2vw,6.25rem)] sm:leading-[0.98] sm:tracking-[-0.045em] ${dark ? "text-[#F8F0E5]" : "text-[#082052]"
            }`}
        >
          <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
            <span className="js-hero-line block will-change-transform">
              JHARSUGUDA&apos;S
            </span>
          </span>
          <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
            <span
              className={`js-hero-line block will-change-transform ${dark
                ? "nex-gradient-text"
                : "bg-gradient-to-r from-[#082052] via-[#1C4E9C] to-[#5795FF] bg-clip-text text-transparent"
                }`}
            >
              NEW WAY
            </span>
          </span>
          <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
            <span className="js-hero-line block will-change-transform">
              TO TRAVEL<span className="text-[#5795FF]">.</span>
            </span>
          </span>
        </h1>

        {/* Supporting text */}
        <p
          ref={descRef}
          className={`mt-3.5 max-w-[34ch] text-[15px] font-medium leading-[1.6] sm:mx-auto sm:mt-5 sm:max-w-xl sm:text-base sm:leading-7 ${dark ? "text-[#F8F0E5]/85" : "text-[#52627A]"
            }`}
        >
          Comfortable rides. Professional drivers.
          <br className="hidden sm:block" /> Journeys made better.
        </p>

        {/* Main CTAs */}
        <div
          ref={ctaRef}
          className="mt-6 flex flex-wrap items-center justify-start gap-3 sm:mt-7 sm:justify-center sm:gap-4"
        >
          <a
            href="#booking"
            className={`btn fx-4 nex-hero-cta js-hero-cta group inline-flex min-h-12 items-center gap-3 rounded-xl px-7 py-3.5 text-xs font-bold tracking-[0.12em] sm:px-8 sm:py-4 ${dark
              ? "bg-[#F8F0E5] text-[#082052]"
              : "bg-[#082052] text-[#F8F0E5]"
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
              ref={callBtnRef}
              href={telHref}
              onMouseEnter={handleCallEnter}
              onMouseLeave={handleCallLeave}
              onFocus={handleCallEnter}
              onBlur={handleCallLeave}
              onPointerDown={handleCallDown}
              onPointerUp={handleCallUp}
              className={`js-hero-cta inline-flex min-h-12 items-center gap-2.5 rounded-xl border px-7 py-3.5 text-xs font-bold tracking-[0.12em] will-change-transform sm:px-8 sm:py-4 ${dark
                ? "border-white/25 bg-white/10 text-[#F8F0E5]"
                : "border-[#082052]/25 bg-white/80 text-[#082052]"
                }`}
            >
              <span ref={callIconRef} className="inline-flex shrink-0 origin-center">
                <FiPhone size={15} />
              </span>
              CALL NOW
            </a>
          )}
        </div>

        {/* Brand statement */}
        <p
          ref={statementRef}
          className={`mt-5 text-[11px] font-bold tracking-[0.22em] sm:mt-8 sm:text-[10px] ${dark ? "text-[#F8F0E5]/70 sm:text-[#F8F0E5]/55" : "text-[#52627A]"
            }`}
        >
          YOUR JOURNEY, OUR PRIORITY
        </p>
      </div>

      {/* Bottom information bar (kept clear above overlapping BookingPanel) */}
      <div
        ref={bottomBarRef}
        className="relative z-10 mx-auto flex w-full max-w-[1450px] items-center justify-between pt-3 sm:px-4 sm:pt-4 md:px-6"
      >
        <span
          className={`hidden text-[10px] font-bold tracking-[0.2em] sm:block ${dark ? "text-[#F8F0E5]/55" : "text-[#52627A]"
            }`}
        >
          COMFORT IN EVERY MILE
        </span>

        <a
          href="#booking"
          className={`inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.2em] transition-colors hover:text-[#5795FF] sm:mx-0 sm:text-[10px] ${dark ? "text-[#F8F0E5]/85 sm:text-[#F8F0E5]/75" : "text-[#082052]"
            }`}
        >
          SCROLL TO EXPLORE
          <FiArrowDown size={14} className="shrink-0" />
        </a>

        <span
          className={`hidden text-[10px] font-bold tracking-[0.2em] sm:block ${dark ? "text-[#F8F0E5]/55" : "text-[#52627A]"
            }`}
        >
          TRAVEL WITH CONFIDENCE
        </span>
      </div>
    </section>
  );
}
