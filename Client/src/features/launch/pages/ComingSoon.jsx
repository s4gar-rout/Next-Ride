import { useEffect } from "react";
import BrandLogo from "../../../components/BrandLogo";
import CountdownUnit from "../components/CountdownUnit";
import useLaunchCountdown from "../hooks/useLaunchCountdown";

export default function ComingSoon() {
  const { days, hours, minutes, seconds, isLive } = useLaunchCountdown();

  useEffect(() => {
    document.title = "NEXTRIDES | We Are Coming Soon";
  }, []);

  const units = [
    { label: "DAYS", value: days },
    { label: "HOURS", value: hours },
    { label: "MINUTES", value: minutes },
    { label: "SECONDS", value: seconds },
  ];

  return (
    <main className="nex-launch-bg flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden px-3 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-[#F5F0E7] sm:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {/* Brand Wordmark */}
        <BrandLogo className="text-[20px] tracking-[0.34em] text-[#F5F0E7] sm:text-2xl" />

        {/* Primary Headline */}
        <h1 className="mt-5 max-w-4xl text-[clamp(1.85rem,6vw,4rem)] font-extrabold uppercase leading-[1.04] tracking-[-0.03em] text-[#F5F0E7] sm:mt-6">
          JHARSUGUDA, GET READY.
        </h1>

        {/* Subheadline */}
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-[#A9C5EE] sm:mt-4 sm:text-sm md:text-base">
          A NEW ERA OF TRAVEL IS COMING.
        </p>

        {/* Coming Soon Status */}
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.26em] text-[#C7A979] sm:mt-3.5 sm:text-xs">
          WE ARE COMING SOON.
        </p>

        {/* Countdown Region */}
        <section
          aria-label={
            isLive
              ? "Launch countdown complete: We are live"
              : `Launch countdown: ${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds remaining`
          }
          className="mt-8 w-full max-w-2xl sm:mt-10 lg:max-w-3xl"
        >
          <div className="grid grid-cols-4 gap-1.5 sm:gap-4 md:gap-5">
            {units.map((unit) => (
              <CountdownUnit
                key={unit.label}
                label={unit.label}
                value={unit.value}
              />
            ))}
          </div>

          {isLive && (
            <p
              role="status"
              aria-live="polite"
              className="mt-6 text-xs font-extrabold uppercase tracking-[0.32em] text-[#A9C5EE] sm:text-sm"
            >
              WE ARE LIVE
            </p>
          )}
        </section>

        {/* Launch Date */}
        <p className="mt-9 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D8E0EA]/80 sm:mt-11 sm:text-xs">
          01 JANUARY 2027 · 12:00 PM IST
        </p>
      </div>
    </main>
  );
}
