export default function BrandLogo({
  className = "text-[15px] tracking-[0.22em] sm:text-base sm:tracking-[0.24em]",
  accentClassName = "text-[#80AFFF]",
}) {
  return (
    <span
      aria-label="NEXTRIDES"
      className={`nex-wordmark inline-flex shrink-0 items-center whitespace-nowrap ${className}`}
    >
      <span aria-hidden="true">NE</span>
      <span aria-hidden="true" className={accentClassName}>
        X
      </span>
      <span aria-hidden="true">TRIDES</span>
    </span>
  );
}
