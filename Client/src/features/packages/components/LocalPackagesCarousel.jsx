import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiClock,
  FiCompass,
  FiMapPin,
} from "react-icons/fi";
import formatINR from "../../../lib/formatCurrency";

const AUTO_SCROLL_SPEED_PX_PER_SEC = 40;
const CARD_GAP_PX = 20;

function getStartingPrice(pkg) {
  const prices = (pkg?.availableCars || [])
    .map((entry) => Number(entry?.packagePrice))
    .filter((price) => Number.isFinite(price) && price >= 0);

  return prices.length > 0 ? Math.min(...prices) : null;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function LocalPackageCard({ pkg, isClone = false, cardRef }) {
  const [imageFailed, setImageFailed] = useState(false);
  const startingPrice = getStartingPrice(pkg);

  return (
    <article
      ref={cardRef}
      aria-hidden={isClone || undefined}
      className="group flex w-[84%] shrink-0 flex-col overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--nex-focus-ring)]/40 hover:shadow-[var(--nex-shadow)] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]"
    >
      <div className="relative h-48 w-full overflow-hidden bg-[#082052]">
        {pkg.image?.url && !imageFailed ? (
          <img
            src={pkg.image.url}
            alt={pkg.packageName}
            loading="lazy"
            decoding="async"
            draggable="false"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/40">
            <FiCompass size={32} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[10px] font-bold tracking-widest text-[var(--nex-focus-ring)]">
          LOCAL PACKAGE
        </span>
        <h3 className="mt-1 text-lg font-bold text-[var(--nex-text)]">
          {pkg.packageName}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-[var(--nex-text-muted)]">
          {pkg.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--nex-text-muted)]">
          <span className="inline-flex items-center gap-1">
            <FiClock size={13} /> {pkg.durationHours} hrs
          </span>
          <span className="inline-flex items-center gap-1">
            <FiMapPin size={13} /> {pkg.includedKm} km
          </span>
        </div>

        {startingPrice !== null && (
          <p className="mt-3 text-sm font-extrabold text-[var(--nex-text)]">
            Starting at {formatINR(startingPrice)}
          </p>
        )}

        <div className="mt-auto flex gap-2 pt-5">
          <Link
            to={`/packages/${pkg._id}`}
            tabIndex={isClone ? -1 : undefined}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--nex-border)] px-3 py-2.5 text-xs font-bold tracking-wider transition-colors hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)]"
          >
            DETAILS
          </Link>
          <Link
            to={`/booking/local-package/${pkg._id}`}
            tabIndex={isClone ? -1 : undefined}
            className="btn fx-4 inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nex-btn-bg)] px-3 py-2.5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
          >
            BOOK NOW <FiArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function LocalPackagesCarousel({
  packages = [],
  title = "Local Packages",
}) {
  const { pathname, search } = useLocation();
  const prefersReduced = usePrefersReducedMotion();
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const firstSetEndRef = useRef(null);

  const offsetRef = useRef(0);
  const singleSetWidthRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isAnimatingStepRef = useRef(false);
  const stepAnimIdRef = useRef(null);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startOffset: 0,
    hasMoved: false,
  });

  const [isDragging, setIsDragging] = useState(false);

  const canLoop = packages.length > 1;

  // Render primary set + seamless wrap passes only when multiple packages exist
  const trackItems = useMemo(() => {
    if (!canLoop) {
      return packages.map((pkg, idx) => ({
        key: `primary-${pkg._id || idx}`,
        pkg,
        isClone: false,
      }));
    }

    const passes = packages.length <= 3 ? 3 : 2;
    const items = [];
    for (let pass = 0; pass < passes; pass += 1) {
      packages.forEach((pkg, idx) => {
        items.push({
          key: `pass-${pass}-${pkg._id || idx}`,
          pkg,
          isClone: pass > 0,
        });
      });
    }
    return items;
  }, [packages, canLoop]);

  const normalizeOffset = useCallback(
    (nextPos) => {
      const setWidth = singleSetWidthRef.current;
      if (!canLoop || setWidth <= 0) return Math.max(0, nextPos);
      let wrapped = nextPos % setWidth;
      if (wrapped < 0) wrapped += setWidth;
      return wrapped;
    },
    [canLoop]
  );

  const applyTransform = useCallback((offset) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  }, []);

  const measureSetWidth = useCallback(() => {
    const marker = firstSetEndRef.current;
    if (!marker || !canLoop) {
      singleSetWidthRef.current = 0;
      offsetRef.current = 0;
      applyTransform(0);
      return;
    }

    // Distance from track origin to first cloned card equals one full set + gap
    singleSetWidthRef.current = marker.offsetLeft;
    offsetRef.current = normalizeOffset(offsetRef.current);
    applyTransform(offsetRef.current);
  }, [canLoop, normalizeOffset, applyTransform]);

  useEffect(() => {
    measureSetWidth();
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureSetWidth);
      return () => window.removeEventListener("resize", measureSetWidth);
    }

    const observer = new ResizeObserver(measureSetWidth);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [measureSetWidth, trackItems.length]);

  // Seamless continuous GPU autoplay loop with visibility & interaction pause
  useEffect(() => {
    if (!canLoop || prefersReduced) return;

    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      const paused =
        document.visibilityState === "hidden" ||
        isHoveredRef.current ||
        isFocusedRef.current ||
        dragRef.current.active ||
        isAnimatingStepRef.current;

      if (!paused && singleSetWidthRef.current > 0) {
        const next = normalizeOffset(
          offsetRef.current + (AUTO_SCROLL_SPEED_PX_PER_SEC * dt) / 1000
        );
        offsetRef.current = next;
        applyTransform(next);
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      lastTime = performance.now();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [canLoop, prefersReduced, normalizeOffset, applyTransform]);

  useEffect(() => {
    return () => {
      if (stepAnimIdRef.current !== null) {
        cancelAnimationFrame(stepAnimIdRef.current);
      }
    };
  }, []);

  const stepByCard = useCallback(
    (direction) => {
      const track = trackRef.current;
      if (!track || !canLoop) return;

      const firstCard = track.querySelector("article");
      const stepSize = (firstCard ? firstCard.offsetWidth : 320) + CARD_GAP_PX;

      if (prefersReduced) {
        const target = normalizeOffset(offsetRef.current + direction * stepSize);
        offsetRef.current = target;
        applyTransform(target);
        return;
      }

      if (stepAnimIdRef.current !== null) {
        cancelAnimationFrame(stepAnimIdRef.current);
      }

      isAnimatingStepRef.current = true;
      const start = offsetRef.current;
      const delta = direction * stepSize;
      const duration = 420;
      const startTime = performance.now();

      const animateStep = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const next = normalizeOffset(start + delta * eased);

        offsetRef.current = next;
        applyTransform(next);

        if (progress < 1) {
          stepAnimIdRef.current = requestAnimationFrame(animateStep);
        } else {
          isAnimatingStepRef.current = false;
          stepAnimIdRef.current = null;
        }
      };

      stepAnimIdRef.current = requestAnimationFrame(animateStep);
    },
    [canLoop, prefersReduced, normalizeOffset, applyTransform]
  );

  const handlePointerDown = (event) => {
    if (!canLoop) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("a, button")) return;

    if (stepAnimIdRef.current !== null) {
      cancelAnimationFrame(stepAnimIdRef.current);
      isAnimatingStepRef.current = false;
    }

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffset: offsetRef.current,
      hasMoved: false,
    };
    setIsDragging(true);
    viewportRef.current?.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - dragRef.current.startX;
    if (Math.abs(deltaX) > 6) {
      dragRef.current.hasMoved = true;
    }

    const next = normalizeOffset(dragRef.current.startOffset - deltaX);
    offsetRef.current = next;
    applyTransform(next);
  };

  const endPointerDrag = (event) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setIsDragging(false);

    try {
      viewportRef.current?.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore release errors if pointer is no longer captured
    }

    window.setTimeout(() => {
      dragRef.current.hasMoved = false;
    }, 0);
  };

  const handleClickCapture = (event) => {
    if (dragRef.current.hasMoved) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleExploreAllClick = (event) => {
    if (pathname === "/packages" && !search) {
      event.preventDefault();
      const target =
        document.getElementById("tour-packages") ||
        document.getElementById("all-packages");
      const behavior = prefersReduced ? "auto" : "smooth";

      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior });
      }
    }
  };

  if (!packages.length) return null;

  return (
    <section aria-label={title} className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--nex-text)] sm:text-2xl">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--nex-text-muted)]">
            Curated hourly &amp; kilometre local rides
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <Link
            to="/packages"
            onClick={handleExploreAllClick}
            className="group inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] px-3.5 text-[11px] font-bold tracking-[0.06em] text-[var(--nex-text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--nex-focus-ring)] hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] sm:px-4 sm:text-xs"
          >
            <span>EXPLORE ALL PACKAGES</span>
            <FiArrowUpRight
              size={14}
              aria-hidden="true"
              className="shrink-0 text-[var(--nex-focus-ring)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>

          {canLoop && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepByCard(-1)}
                aria-label="Previous local package"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text)] transition-colors hover:border-[var(--nex-focus-ring)] hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)]"
              >
                <FiArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => stepByCard(1)}
                aria-label="Next local package"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text)] transition-colors hover:border-[var(--nex-focus-ring)] hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)]"
              >
                <FiArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={viewportRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            isFocusedRef.current = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
        onClickCapture={handleClickCapture}
        className={`relative w-full overflow-hidden py-2 select-none touch-pan-y ${
          canLoop ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""
        }`}
      >
        <div
          ref={trackRef}
          className="relative flex w-full gap-5 will-change-transform"
        >
          {trackItems.map((item, idx) => {
            const isFirstClone = canLoop && idx === packages.length;
            return (
              <LocalPackageCard
                key={item.key}
                pkg={item.pkg}
                isClone={item.isClone}
                cardRef={isFirstClone ? firstSetEndRef : undefined}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
