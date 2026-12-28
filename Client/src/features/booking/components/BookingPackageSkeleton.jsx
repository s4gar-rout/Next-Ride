export default function BookingPackageSkeleton() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading package details"
    >
      <div className="space-y-6 lg:col-span-2">
        <div className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]">
          <div className="h-52 w-full animate-pulse bg-[var(--nex-hover-bg)]" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-28 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
            <div className="h-6 w-2/3 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
            <div className="h-4 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
              <div className="h-14 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
              <div className="h-14 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
              <div className="h-14 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6">
          <div className="h-5 w-40 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
        </div>
      </div>

      <div className="h-80 animate-pulse rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6" />
    </div>
  );
}
