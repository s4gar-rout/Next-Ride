const STATUS_STYLES = {
  Open: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  "In Progress": "border-sky-500/30 bg-sky-500/10 text-sky-500",
  Resolved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  Closed: "border-slate-500/30 bg-slate-500/10 text-slate-400",
};

export default function IssueStatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] ||
    "border-[var(--nex-border)] bg-[var(--nex-hover-bg)] text-[var(--nex-text)]";

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-[11px] font-bold tracking-wide ${style}`}
    >
      {status}
    </span>
  );
}
