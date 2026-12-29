/**
 * Reusable 20 Meridian SVG Arc Spinner (Dashring Loader).
 * Pure SVG + CSS animation, respecting prefers-reduced-motion.
 */
export default function Loader({
  size = "medium",
  label = "Loading...",
  showLabel = false,
  className = "",
  fullScreen = false,
  overlay = false,
}) {
  const resolvedSize =
    size === "small" || size === "medium" || size === "large"
      ? size
      : "medium";

  const hasLabel = typeof label === "string" && label.trim().length > 0;

  const spinner = (
    <svg
      className={`ld-dashring ld-dashring--${resolvedSize}`}
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" />
    </svg>
  );

  const content = (
    <span
      className={`inline-flex ${
        showLabel ? "flex-col items-center gap-3" : "items-center justify-center"
      } ${className}`.trim()}
      {...(hasLabel ? { role: "status", "aria-live": "polite" } : { "aria-hidden": "true" })}
    >
      {spinner}
      {hasLabel && (
        <span
          className={
            showLabel
              ? "text-sm font-medium text-[var(--nex-text-muted)]"
              : "sr-only"
          }
        >
          {label}
        </span>
      )}
    </span>
  );

  if (overlay) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-[#06132F]/50 backdrop-blur-xs ${className}`.trim()}
        aria-busy="true"
      >
        {content}
      </div>
    );
  }

  if (fullScreen) {
    return (
      <main
        className={`flex min-h-dvh w-full items-center justify-center bg-[var(--nex-bg)] text-[var(--nex-text)] ${className}`.trim()}
        aria-busy="true"
      >
        {content}
      </main>
    );
  }

  return content;
}
