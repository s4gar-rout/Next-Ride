import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

const HOURS_12 = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
const MINUTES_STEP = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

function parse24Time(val) {
  if (!val || !/^\d{2}:\d{2}$/.test(val)) {
    return { hour12: "09", minute: "00", period: "AM", hasValue: false };
  }
  const [hStr, mStr] = val.split(":");
  const h24 = Number(hStr);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12: String(h12).padStart(2, "0"),
    minute: mStr,
    period,
    hasValue: true,
  };
}

function to24Time(hour12, minute, period) {
  let h = Number(hour12);
  if (period === "AM" && h === 12) h = 0;
  else if (period === "PM" && h !== 12) h += 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

export default function TimePickerField({
  id,
  name,
  value,
  onChange,
  placeholder = "Select time",
  allowClear = false,
  className = "",
  disabled = false,
  dark,
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 296, isMobile: false });

  const parsed = useMemo(() => parse24Time(value), [value]);

  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const readoutRef = useRef(null);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setCoords({ top: 0, left: 0, width: window.innerWidth, isMobile: true });
      return;
    }

    const rect = el.getBoundingClientRect();
    const popWidth = 296;
    const popHeight = 310;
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
    if (!open || !popoverRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        popoverRef.current,
        { opacity: 0, y: 6, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.2,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, popoverRef);

    return () => ctx.revert();
  }, [open]);

  const emitTime = (nextHour12, nextMinute, nextPeriod) => {
    const next24 = to24Time(nextHour12, nextMinute, nextPeriod);
    if (onChange) {
      onChange({ target: { name, value: next24 } });
    }
    if (readoutRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        readoutRef.current,
        { opacity: 0.65, y: 2 },
        { opacity: 1, y: 0, duration: 0.16, ease: "power2.out", clearProps: "transform" }
      );
    }
  };

  const isDarkSurface =
    dark !== undefined
      ? dark
      : typeof document !== "undefined" &&
        document.documentElement.getAttribute("data-theme") !== "light";

  const surfaceClass = isDarkSurface
    ? "border-white/12 bg-gradient-to-b from-[#0D2550] to-[#081A3A] text-[#F5F0E7] shadow-xl shadow-black/45"
    : "border-[#D8E0EA] bg-gradient-to-b from-white to-[#F8FAFC] text-[#07152D] shadow-xl shadow-[#082052]/12";

  const mutedText = isDarkSurface ? "text-[#D8E0EA]/60" : "text-[#475569]";
  const cellIdle = isDarkSurface
    ? "text-[#F5F0E7]/80 hover:bg-white/10 hover:text-white"
    : "text-[#07152D]/80 hover:bg-[#082052]/8 hover:text-[#07152D]";

  const displayLabel = parsed.hasValue
    ? `${parsed.hour12}:${parsed.minute} ${parsed.period}`
    : placeholder;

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
        <span className={parsed.hasValue ? "" : "opacity-55"}>
          {displayLabel}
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
              aria-label="Choose time"
              style={
                coords.isMobile
                  ? undefined
                  : { top: `${coords.top}px`, left: `${coords.left}px`, width: `${coords.width}px` }
              }
              className={`pointer-events-auto w-full max-w-[308px] rounded-2xl border p-3.5 font-sans backdrop-blur-xl ${surfaceClass}`}
            >
              {/* Header: Pickup Time Readout + Compact AM/PM */}
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-current/10 pb-2.5">
                <div>
                  <p className={`text-[9px] font-bold uppercase tracking-[0.2em] ${mutedText}`}>
                    PICKUP TIME
                  </p>
                  <p
                    ref={readoutRef}
                    className="mt-0.5 text-xl font-extrabold leading-none tracking-tight tabular-nums"
                  >
                    {parsed.hour12}:{parsed.minute}{" "}
                    <span
                      className={`text-xs font-bold ${
                        isDarkSurface ? "text-[#80AFFF]" : "text-[#2868C7]"
                      }`}
                    >
                      {parsed.period}
                    </span>
                  </p>
                </div>

                <div
                  className={`inline-grid grid-cols-2 rounded-lg p-0.5 ${
                    isDarkSurface ? "bg-white/[0.06]" : "bg-[#082052]/[0.06]"
                  }`}
                >
                  {["AM", "PM"].map((periodOption) => {
                    const active = parsed.period === periodOption;
                    return (
                      <button
                        key={periodOption}
                        type="button"
                        onClick={() =>
                          emitTime(parsed.hour12, parsed.minute, periodOption)
                        }
                        aria-pressed={active}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          active
                            ? "bg-[#2868C7] text-white shadow-xs"
                            : mutedText
                        }`}
                      >
                        {periodOption}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hours */}
              <div className="mb-2.5">
                <p className={`mb-1 text-[9px] font-bold uppercase tracking-[0.2em] ${mutedText}`}>
                  HOUR
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {HOURS_12.map((h) => {
                    const active = parsed.hasValue && parsed.hour12 === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => emitTime(h, parsed.minute, parsed.period)}
                        aria-pressed={active}
                        className={`h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
                          active
                            ? "bg-[#2868C7] font-bold text-white shadow-xs shadow-[#2868C7]/30"
                            : cellIdle
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minutes */}
              <div className="mb-3">
                <p className={`mb-1 text-[9px] font-bold uppercase tracking-[0.2em] ${mutedText}`}>
                  MINUTE
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {MINUTES_STEP.map((m) => {
                    const active = parsed.hasValue && parsed.minute === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => emitTime(parsed.hour12, m, parsed.period)}
                        aria-pressed={active}
                        className={`h-8 rounded-full text-xs font-semibold tabular-nums transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
                          active
                            ? "bg-[#2868C7] font-bold text-white shadow-xs shadow-[#2868C7]/30"
                            : cellIdle
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div
                className={`flex items-center border-t border-current/10 pt-2.5 ${
                  allowClear && parsed.hasValue ? "justify-between" : "justify-end"
                }`}
              >
                {allowClear && parsed.hasValue && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onChange) onChange({ target: { name, value: "" } });
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={`px-1 py-1 text-xs font-semibold transition-opacity hover:opacity-100 ${mutedText}`}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!parsed.hasValue) {
                      emitTime(parsed.hour12, parsed.minute, parsed.period);
                    }
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className="rounded-xl bg-[#2868C7] px-4 py-1.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-[#1C4E9C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
