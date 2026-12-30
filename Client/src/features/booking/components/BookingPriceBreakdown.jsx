import formatINR from "../../../lib/formatCurrency";

export default function BookingPriceBreakdown({
  estimate,
  estimating,
  selectedCarEntry,
  extraLines = [],
}) {
  const packagePrice =
    estimate?.packagePrice ?? selectedCarEntry?.packagePrice ?? null;
  const total = estimate?.estimatedTotal ?? packagePrice;

  const excludedCharges = Array.isArray(estimate?.excludedCharges)
    ? estimate.excludedCharges.filter(
        (item) => !/state permit/i.test(String(item))
      )
    : [];

  return (
    <aside className="h-fit rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6">
      <h2 className="text-base font-extrabold text-[var(--nex-text)]">
        Price Breakdown
      </h2>

      {estimating ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
          <div className="h-8 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
        </div>
      ) : (
        <div className="mt-4 space-y-3 text-sm">
          {packagePrice !== null && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--nex-text-muted)]">Package Fare</span>
              <span className="font-bold text-[var(--nex-text)]">
                {formatINR(packagePrice)}
              </span>
            </div>
          )}

          {extraLines.map((line) => (
            <div
              key={line.label}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="text-[var(--nex-text-muted)]">{line.label}</span>
              <span className="font-semibold text-[var(--nex-text)]">
                {line.value}
              </span>
            </div>
          ))}

          {total !== null && (
            <div className="flex items-center justify-between gap-3 border-t border-[var(--nex-border)] pt-3">
              <span className="font-bold text-[var(--nex-text)]">
                Estimated Total
              </span>
              <span className="text-xl font-extrabold text-[var(--nex-text)]">
                {formatINR(total)}
              </span>
            </div>
          )}

          {excludedCharges.length > 0 && (
              <div className="space-y-1.5 border-t border-[var(--nex-border)] pt-3 text-xs text-[var(--nex-text-muted)]">
                <p className="font-semibold text-[var(--nex-text)]">
                  Additional / Excluded Charges
                </p>
                <ul className="list-disc space-y-1 pl-4">
                  {excludedCharges.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      )}
    </aside>
  );
}
