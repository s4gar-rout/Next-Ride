import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseYMD(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadableDate(ymd) {
  const d = parseYMD(ymd);
  if (!d) return "";
  return `${String(d.getDate()).padStart(2, "0")} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default function DatePickerField({
  id,
  name,
  value,
  min,
  onChange,
  placeholder = "Select date",
  className = "",
  disabled = false,
  dark,
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 310, isMobile: false });

  const selectedDate = useMemo(() => parseYMD(value), [value]);
  const todayYMD = useMemo(() => toYMD(new Date()), []);
  const minYMD = min || "";

  const [viewMonth, setViewMonth] = useState(() => {
    const base = parseYMD(value) || parseYMD(min) || new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const gridRef = useRef(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setCoords({ top: 0, left: 0, width: window.innerWidth, isMobile: true });
      return;
    }

    const rect = el.getBoundingClientRect();
    const popWidth = 316;
    const popHeight = 350;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < popHeight && rect.top > popHeight;

    const top = openUp
      ? Math.max(12, rect.top - popHeight - 8)
      : Math.min(window.innerHeight - popHeight - 12, rect.bottom + 8);

    const left = Math.min(
      window.innerWidth - popWidth - 12,
      Math.max(12, rect.left)
    );

    setCoords({ top, left, width: popWidth, isMobile: false });
  }, []);

  const openPicker = () => {
    if (disabled) return;
    const base = parseYMD(value) || parseYMD(min) || new Date();
    setViewMonth({ year: base.getFullYear(), month: base.getMonth() });
    updatePosition();
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (
        !popoverRef.current?.contains(e.target) &&
        !triggerRef.current?.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("resize", updatePosition);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, updatePosition]);

  useLayoutEffect(() => {
    if (!open || !popoverRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        popoverRef.current,
        { opacity: 0, y: 8, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.22,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, popoverRef);

    return () => ctx.revert();
  }, [open]);

  const calendarDays = useMemo(() => {
    const { year, month } = viewMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(year, month, day);
      const ymd = toYMD(dateObj);
      const isDisabled = Boolean(minYMD && ymd < minYMD);
      cells.push({
        day,
        ymd,
        isDisabled,
        isToday: ymd === todayYMD,
        isSelected: value === ymd,
      });
    }
    return cells;
  }, [viewMonth, minYMD, todayYMD, value]);

  const canGoPrev = useMemo(() => {
    if (!minYMD) return true;
    const prevMonthLastDay = toYMD(new Date(viewMonth.year, viewMonth.month, 0));
    return prevMonthLastDay >= minYMD;
  }, [viewMonth, minYMD]);

  const goMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleSelectDate = (ymd) => {
    if (onChange) {
      onChange({ target: { name, value: ymd } });
    }
    setOpen(false);
    triggerRef.current?.focus();
  };

  const isDarkSurface =
    dark !== undefined
      ? dark
      : typeof document !== "undefined" &&
        document.documentElement.getAttribute("data-theme") !== "light";

  const surfaceClass = isDarkSurface
    ? "border-white/15 bg-[#0A1F44] text-[#F5F0E7] shadow-2xl shadow-black/50"
    : "border-[#D8E0EA] bg-white text-[#07152D] shadow-2xl shadow-[#082052]/15";

  const mutedText = isDarkSurface ? "text-[#D8E0EA]/60" : "text-[#475569]";
  const navBtnClass = isDarkSurface
    ? "border-white/15 text-[#F5F0E7] hover:border-[#80AFFF]/60 hover:bg-white/10"
    : "border-[#CBD5E1] text-[#07152D] hover:border-[#082052]/40 hover:bg-[#F8FAFC]";

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPicker())}
        className={`flex items-center justify-between text-left ${className}`}
      >
        <span className={selectedDate ? "" : "opacity-55"}>
          {selectedDate ? formatReadableDate(value) : placeholder}
        </span>
      </button>

      {open &&
        createPortal(
          <div
            className={
              coords.isMobile
                ? "fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
                : "fixed inset-0 z-[70] pointer-events-none"
            }
          >
            <div
              ref={popoverRef}
              role="dialog"
              aria-modal={coords.isMobile}
              aria-label="Choose date"
              style={
                coords.isMobile
                  ? undefined
                  : { top: `${coords.top}px`, left: `${coords.left}px`, width: `${coords.width}px` }
              }
              className={`pointer-events-auto w-full max-w-[336px] rounded-2xl border p-4 font-sans backdrop-blur-xl ${surfaceClass}`}
            >
              {/* Month & Year Header */}
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => goMonth(-1)}
                  aria-label="Previous month"
                  className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${navBtnClass}`}
                >
                  <FiChevronLeft size={16} />
                </button>

                <span className="text-sm font-bold tracking-tight">
                  {MONTHS[viewMonth.month]} {viewMonth.year}
                </span>

                <button
                  type="button"
                  onClick={() => goMonth(1)}
                  aria-label="Next month"
                  className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors ${navBtnClass}`}
                >
                  <FiChevronRight size={16} />
                </button>
              </div>

              {/* Weekday Headers */}
              <div className="mb-1.5 grid grid-cols-7 text-center">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    className={`py-1 text-[10px] font-bold uppercase tracking-wider ${mutedText}`}
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* Date Cells */}
              <div ref={gridRef} className="grid grid-cols-7 gap-1">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <span key={`empty-${idx}`} className="h-9 w-full" />;
                  }

                  return (
                    <button
                      key={cell.ymd}
                      type="button"
                      disabled={cell.isDisabled}
                      onClick={() => handleSelectDate(cell.ymd)}
                      aria-label={formatReadableDate(cell.ymd)}
                      aria-pressed={cell.isSelected}
                      className={`relative flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#80AFFF] ${
                        cell.isSelected
                          ? "bg-[#2868C7] font-bold text-white shadow-sm shadow-[#2868C7]/35"
                          : cell.isDisabled
                            ? "cursor-not-allowed opacity-25"
                            : isDarkSurface
                              ? "text-[#F5F0E7] hover:bg-white/10"
                              : "text-[#07152D] hover:bg-[#082052]/8"
                      } ${
                        cell.isToday && !cell.isSelected
                          ? "ring-1 ring-[#80AFFF]/65"
                          : ""
                      }`}
                    >
                      {cell.day}
                      {cell.isToday && !cell.isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 h-1 w-1 rounded-full bg-[#80AFFF]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
