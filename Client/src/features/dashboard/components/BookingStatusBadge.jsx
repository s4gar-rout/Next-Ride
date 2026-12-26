const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    classes: "border-[#D2B48C]/40 bg-[#D2B48C]/15 text-[#F8F0E5]",
    dot: "bg-[#D2B48C]",
  },
  confirmed: {
    label: "Confirmed",
    classes: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
    dot: "bg-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    classes: "border-white/20 bg-white/10 text-white/75",
    dot: "bg-white/60",
  },
  rejected: {
    label: "Rejected",
    classes: "border-red-400/35 bg-red-500/15 text-red-200",
    dot: "bg-red-400",
  },
  completed: {
    label: "Completed",
    classes: "border-[#80AFFF]/40 bg-[#80AFFF]/15 text-[#C6DCFF]",
    dot: "bg-[#80AFFF]",
  },
};

export default function BookingStatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();
  const config = STATUS_CONFIG[normalized] || {
    label: status || "Unknown",
    classes: "border-white/20 bg-white/10 text-white/80",
    dot: "bg-white/60",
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
