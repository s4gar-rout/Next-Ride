import { FiChevronDown } from "react-icons/fi";

export default function AccordionSection({
  id,
  title,
  subtitle = "",
  icon: Icon = null,
  badge = null,
  isOpen,
  onToggle,
  children,
  className = "rounded-2xl border border-[#082052]/10 bg-white shadow-xs",
  headerClassName = "hover:bg-[#F8F0E5]/45",
  iconWrapClassName = "border-[#082052]/10 bg-[#F8F0E5] text-[#082052]",
  titleClassName = "text-[#082052]",
  subtitleClassName = "text-[#082052]/65",
  dividerClassName = "border-[#082052]/10",
}) {
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  return (
    <section className={`overflow-hidden ${className}`}>
      <button
        type="button"
        id={triggerId}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className={`flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#082052] sm:px-6 ${headerClassName}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconWrapClassName}`}
            >
              <Icon size={16} aria-hidden="true" />
            </span>
          )}

          <div className="min-w-0">
            <p className={`truncate text-sm font-bold sm:text-base ${titleClassName}`}>
              {title}
            </p>
            {subtitle && (
              <p className={`truncate text-xs ${subtitleClassName}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {badge}
          <FiChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-300 ${subtitleClassName} ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className={`border-t px-4 pb-5 pt-4 sm:px-6 sm:pb-6 ${dividerClassName}`}>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
