const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    classes: "border-[var(--nex-badge-pending-border)] bg-[var(--nex-badge-pending-bg)] text-[var(--nex-badge-pending-text)]",
    dot: "bg-[var(--nex-warning)]",
  },
  confirmed: {
    label: "Confirmed",
    classes: "border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] text-[var(--nex-badge-success-text)]",
    dot: "bg-[var(--nex-success)]",
  },
  cancelled: {
    label: "Cancelled",
    classes: "border-[var(--nex-badge-neutral-border)] bg-[var(--nex-badge-neutral-bg)] text-[var(--nex-badge-neutral-text)]",
    dot: "bg-[var(--nex-badge-neutral-text)] opacity-60",
  },
  rejected: {
    label: "Rejected",
    classes: "border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] text-[var(--nex-badge-danger-text)]",
    dot: "bg-[var(--nex-error)]",
  },
  completed: {
    label: "Completed",
    classes: "border-[var(--nex-badge-info-border)] bg-[var(--nex-badge-info-bg)] text-[var(--nex-badge-info-text)]",
    dot: "bg-[var(--nex-focus-ring)]",
  },
};

export default function BookingStatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();
  const config = STATUS_CONFIG[normalized] || {
    label: status || "Unknown",
    classes: "border-[var(--nex-badge-neutral-border)] bg-[var(--nex-badge-neutral-bg)] text-[var(--nex-badge-neutral-text)]",
    dot: "bg-[var(--nex-badge-neutral-text)] opacity-60",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
