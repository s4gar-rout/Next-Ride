import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { markIntroCompleted } from "../lib/introStorage";

const WORDMARK_LETTERS = ["N", "E", "X", "T", "R", "I", "D", "E", "S"];
const STATEMENT_LINE_ONE = ["YOUR", "JOURNEY."];
const STATEMENT_LINE_TWO = ["OUR", "PRIORITY."];

export default function CinematicIntro({ dark = true, onRevealStart, onComplete }) {
  const overlayRef = useRef(null);
  const ambientRef = useRef(null);
  const glowRef = useRef(null);
  const stageRef = useRef(null);
  const wordmarkRef = useRef(null);
  const statementRef = useRef(null);
  const supportingRef = useRef(null);

  const completedRef = useRef(false);
  const revealCalledRef = useRef(false);

  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  // Lock page scrolling while intro is mounted and guarantee scroll restoration
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    const finishIntro = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (!revealCalledRef.current) {
        revealCalledRef.current = true;
        onRevealStartRef.current?.();
      }
      markIntroCompleted();
      onCompleteRef.current?.();
    };

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !overlayRef.current) {
      finishIntro();
      return undefined;
    }

    const isMobile = window.innerWidth < 640;

    // Hard safety fallback so visitors can never get stuck on the intro
    const fallbackTimer = window.setTimeout(finishIntro, 6000);

    const ctx = gsap.context(() => {
      const letters = wordmarkRef.current?.querySelectorAll(".js-intro-letter");
      const lineOneWords = statementRef.current?.querySelectorAll(".js-intro-word-1");
      const lineTwoWords = statementRef.current?.querySelectorAll(".js-intro-word-2");
      const fadeGroup = [
        statementRef.current,
        supportingRef.current,
      ].filter(Boolean);

      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: finishIntro,
      });

      // Subtle GPU-composited ambient background drift
      if (ambientRef.current) {
        tl.fromTo(
          ambientRef.current,
          { scale: 1, opacity: 0.85 },
          { scale: 1.07, opacity: 1, duration: 4.2, ease: "sine.inOut" },
          0
        );
      }

      if (glowRef.current) {
        tl.fromTo(
          glowRef.current,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
          0.1
        );
      }

      // 1 & 2. NEXTRIDES wordmark: silky letter-by-letter GPU stagger
      if (letters && letters.length > 0) {
        tl.fromTo(
          letters,
          { opacity: 0, y: 12, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.58,
            stagger: 0.042,
            ease: "power3.out",
          },
          0.12
        );
      }

      // 3. Main statement line 1: YOUR JOURNEY. (word by word)
      if (lineOneWords && lineOneWords.length > 0) {
        tl.fromTo(
          lineOneWords,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.58,
            stagger: 0.13,
            ease: "expo.out",
          },
          0.95
        );
      }

      // 4. Main statement line 2: OUR PRIORITY. (slightly delayed cinematic reveal)
      if (lineTwoWords && lineTwoWords.length > 0) {
        tl.fromTo(
          lineTwoWords,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            stagger: 0.13,
            ease: "expo.out",
          },
          1.42
        );
      }

      // 5. Supporting line: A NEW STANDARD OF CHAUFFEUR-DRIVEN TRAVEL.
      if (supportingRef.current) {
        tl.fromTo(
          supportingRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          1.98
        );
      }

      // 6. Hold briefly, then 7. Smooth GPU-composited zoom-in & cut
      if (fadeGroup.length > 0) {
        tl.to(
          fadeGroup,
          {
            opacity: 0,
            y: -8,
            scale: 1.04,
            duration: 0.42,
            ease: "power2.in",
          },
          3.2
        );
      }

      if (wordmarkRef.current) {
        tl.to(
          wordmarkRef.current,
          {
            scale: isMobile ? 2.2 : 3.2,
            opacity: 0,
            duration: 0.62,
            ease: "power3.in",
          },
          3.28
        );
      }

      if (glowRef.current) {
        tl.to(
          glowRef.current,
          {
            scale: 1.75,
            opacity: 0,
            duration: 0.58,
            ease: "power2.in",
          },
          3.28
        );
      }

      // Trigger homepage reveal right as the overlay fades out
      tl.call(
        () => {
          if (!revealCalledRef.current) {
            revealCalledRef.current = true;
            onRevealStartRef.current?.();
          }
        },
        null,
        3.68
      );

      if (overlayRef.current) {
        tl.to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.4,
            ease: "power2.inOut",
          },
          3.68
        );
      }
    }, overlayRef);

    return () => {
      window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      data-lenis-prevent
      aria-hidden="true"
      className={`fixed inset-0 z-[90] flex items-center justify-center overflow-hidden px-5 select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${
        dark ? "bg-[#07152D] text-[#F5F0E7]" : "bg-[#F8F0E5] text-[#082052]"
      }`}
    >
      {/* Subtle ambient gradient layer */}
      <div
        ref={ambientRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          backgroundImage: dark
            ? "radial-gradient(ellipse at 50% 45%, rgba(40, 104, 199, 0.24) 0%, transparent 58%), radial-gradient(ellipse at 85% 15%, rgba(128, 175, 255, 0.1) 0%, transparent 45%)"
            : "radial-gradient(ellipse at 50% 45%, rgba(128, 175, 255, 0.22) 0%, transparent 58%), radial-gradient(ellipse at 15% 85%, rgba(8, 32, 82, 0.06) 0%, transparent 45%)",
        }}
      />

      {/* Restrained central glow behind wordmark */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute h-44 w-72 rounded-full blur-3xl will-change-transform sm:h-60 sm:w-[30rem]"
        style={{
          background: dark
            ? "rgba(128, 175, 255, 0.14)"
            : "rgba(128, 175, 255, 0.22)",
        }}
      />

      {/* Centered Cinematic Typography Stage */}
      <div
        ref={stageRef}
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center"
      >
        {/* Brand Wordmark (Lastica) */}
        <div
          ref={wordmarkRef}
          className="nex-wordmark max-w-full whitespace-nowrap text-[clamp(1.6rem,7vw,4rem)] leading-none tracking-[0.22em] will-change-transform sm:tracking-[0.34em]"
        >
          {WORDMARK_LETTERS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className={`js-intro-letter inline-block will-change-transform ${
                char === "X" ? "text-[#80AFFF]" : ""
              }`}
            >
              {char}
            </span>
          ))}
        </div>

        {/* Main Statement */}
        <div
          ref={statementRef}
          className="mt-6 space-y-1 text-[clamp(1.75rem,5.4vw,3.35rem)] font-extrabold leading-[1.06] tracking-[-0.03em] sm:mt-7"
        >
          <p>
            {STATEMENT_LINE_ONE.map((word) => (
              <span
                key={word}
                className="js-intro-word-1 mr-[0.28em] inline-block last:mr-0 will-change-transform"
              >
                {word}
              </span>
            ))}
          </p>
          <p>
            {STATEMENT_LINE_TWO.map((word, index) => (
              <span
                key={word}
                className={`js-intro-word-2 mr-[0.28em] inline-block last:mr-0 will-change-transform ${
                  index === 1
                    ? dark
                      ? "text-[#80AFFF]"
                      : "text-[#2868C7]"
                    : ""
                }`}
              >
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* Supporting Line */}
        <p
          ref={supportingRef}
          className={`mt-4 max-w-md text-[11px] font-semibold uppercase tracking-[0.18em] sm:mt-5 sm:text-xs sm:tracking-[0.22em] ${
            dark ? "text-[#D8E0EA]/80" : "text-[#52627A]"
          }`}
        >
          A NEW STANDARD OF CHAUFFEUR-DRIVEN TRAVEL.
        </p>
      </div>
    </div>
  );
}
