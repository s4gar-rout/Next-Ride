import { FiChevronDown, FiSliders } from "react-icons/fi";

const categories = ["All", "Sedan", "MUV", "SUV"];

const sortOptions = [
  {
    value: "recommended",
    label: "Recommended",
  },
  {
    value: "price-low",
    label: "Price: Low to High",
  },
  {
    value: "price-high",
    label: "Price: High to Low",
  },
  {
    value: "seating",
    label: "Seating Capacity",
  },
];

export default function CarFilters({
  category,
  setCategory,
  sortBy,
  setSortBy,
}) {
  return (
    <div className="mb-5 flex flex-col gap-3.5 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
      {/* Category filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--nex-text-muted)]">
          <FiSliders />
          Category
        </span>

        {categories.map((item) => {
          const active = category === item;

          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                active
                  ? "border-[#5795FF] bg-[#2563EB] text-white shadow-[0_0_18px_rgba(37,99,235,0.25)]"
                  : "border-[var(--nex-border)] bg-[var(--nex-hover-bg)] text-[var(--nex-text-muted)] hover:border-[#5795FF]/50 hover:text-[var(--nex-text)]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Sorting */}
      <div className="relative flex items-center gap-3">
        <span className="whitespace-nowrap text-xs text-[var(--nex-text-muted)]">
          Sort by
        </span>

        <div className="relative">
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="min-w-[165px] appearance-none rounded-xl border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] py-2.5 pl-3 pr-9 text-xs font-medium text-[var(--nex-text)] outline-none transition hover:border-[#5795FF]/50 focus:border-[#5795FF]"
          >
            {sortOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-[var(--nex-input-bg)] text-[var(--nex-text)]"
              >
                {option.label}
              </option>
            ))}
          </select>

          <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]" />
        </div>
      </div>
    </div>
  );
}