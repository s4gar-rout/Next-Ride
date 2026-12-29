import FlipDigit from "./FlipDigit";

export default function CountdownUnit({ value, label }) {
  const digits = String(value).padStart(2, "0").split("");

  return (
    <div className="nex-countdown-card flex min-w-0 flex-col items-center justify-center rounded-xl px-1.5 py-3 sm:rounded-2xl sm:px-5 sm:py-5 md:px-6 md:py-6">
      <div className="flex items-center justify-center gap-0.5 sm:gap-2">
        {digits.map((digit, index) => (
          <FlipDigit key={`${label}-${index}`} digit={digit} />
        ))}
      </div>

      <span className="mt-2 text-[8px] font-bold tracking-[0.14em] text-[#A9C5EE] sm:mt-3.5 sm:text-[11px] sm:tracking-[0.24em]">
        {label}
      </span>
    </div>
  );
}
