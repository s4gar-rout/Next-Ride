import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  FiArrowLeft,
  FiArrowRight,
  FiMapPin,
  FiTag,
  FiArrowUpRight,
  FiCompass,
} from "react-icons/fi";

import useDestinations from "../../../hooks/useDestinations";
import formatINR from "../../../lib/formatCurrency";
import { RevealSection } from "../../../components/MotionPrimitives";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function DestinationPreviewCard({ destination, onSelect }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = destination.image?.url;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Select destination ${destination.name}`}
      className="destination-preview group relative focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={destination.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={() => setImageFailed(true)}
          className="js-preview-img"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#082052] text-white/40">
          <FiCompass size={28} />
        </div>
      )}

      <div className="destination-preview-overlay" />

      <div className="destination-preview-info js-preview-info">
        <p className="hidden text-[8px] font-bold uppercase tracking-widest text-[#80AFFF] sm:block">
          {destination.region}
        </p>

        <h4 className="line-clamp-2 text-sm font-bold leading-snug text-[#F8F0E5] sm:text-base">
          {destination.name}
        </h4>

        <span className="mt-2 hidden items-center gap-1 text-[9px] font-semibold text-white/80 sm:flex">
          EXPLORE <FiArrowUpRight className="shrink-0" />
        </span>
      </div>

      <div className="destination-preview-border" />
    </button>
  );
}

export default function DestinationsSection() {
  const { destinations, loading, error, refresh } = useDestinations({
    localOnly: true,
  });

  const prefersReduced = usePrefersReducedMotion();

  const [navState, setNavState] = useState({
    activeIndex: 0,
    previousIndex: 0,
    direction: 1,
  });

  // Refs for GSAP-animated elements (desktop & mobile)
  const showcaseRef = useRef(null);
  const bgActiveRef = useRef(null);
  const bgOverlayRef = useRef(null);
  const regionRef = useRef(null);
  const titleRef = useRef(null);
  const metaRef = useRef(null);
  const ctaRef = useRef(null);
  const previewTrackRef = useRef(null);
  const progressBarRef = useRef(null);

  const mobileCardRef = useRef(null);
  const mobileBgRef = useRef(null);
  const mobileContentRef = useRef(null);
  const mobileProgressRef = useRef(null);

  const carouselRef = useRef(null);
  const exitTweenRef = useRef(null);
  const enterTlRef = useRef(null);
  const hasMountedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);

  const dragRef = useRef({
    startX: 0,
    startScrollLeft: 0,
    isDragging: false,
    hasMoved: false,
  });

  const touchSwipeRef = useRef({
    startX: 0,
    startY: 0,
    tracking: false,
  });

  const total = destinations.length;
  const safeActiveIndex =
    total > 0 && navState.activeIndex < total ? navState.activeIndex : 0;
  const safePreviousIndex =
    total > 0 && navState.previousIndex < total
      ? navState.previousIndex
      : safeActiveIndex;

  const activeDestination = destinations[safeActiveIndex];
  const previousDestination = destinations[safePreviousIndex];

  const previewDestinations = destinations
    .map((destination, index) => ({
      ...destination,
      originalIndex: index,
    }))
    .filter((destination) => destination.originalIndex !== safeActiveIndex);

  // Preload adjacent and remaining destination images to prevent flashes
  useEffect(() => {
    if (!total) return;

    const nextIdx = (safeActiveIndex + 1) % total;
    const prevIdx = (safeActiveIndex - 1 + total) % total;
    const priorityIndices = [
      safeActiveIndex,
      nextIdx,
      prevIdx,
      ...destinations.map((_, idx) => idx),
    ];

    const seen = new Set();
    priorityIndices.forEach((idx) => {
      const url = destinations[idx]?.image?.url;
      if (url && !seen.has(url)) {
        seen.add(url);
        const img = new Image();
        img.src = url;
      }
    });
  }, [destinations, safeActiveIndex, total]);

  // Clean up any active GSAP timelines on unmount
  useEffect(() => {
    return () => {
      exitTweenRef.current?.kill();
      enterTlRef.current?.kill();
    };
  }, []);

  const changeDestination = useCallback(
    (index, direction = 1) => {
      if (!total) return;

      const nextIndex = (index + total) % total;
      if (nextIndex === safeActiveIndex) return;

      carouselRef.current?.scrollTo({
        left: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });

      // Kill any in-flight exit/enter animations to prevent overlap on rapid clicks
      exitTweenRef.current?.kill();
      enterTlRef.current?.kill();

      if (prefersReduced) {
        setNavState({
          activeIndex: nextIndex,
          previousIndex: safeActiveIndex,
          direction,
        });
        return;
      }

      const exitTargets = [
        regionRef.current,
        titleRef.current,
        metaRef.current,
        ctaRef.current,
        mobileContentRef.current,
      ].filter(Boolean);

      if (exitTargets.length === 0) {
        setNavState({
          activeIndex: nextIndex,
          previousIndex: safeActiveIndex,
          direction,
        });
        return;
      }

      exitTweenRef.current = gsap.to(exitTargets, {
        opacity: 0,
        y: -8,
        duration: 0.18,
        ease: "power2.in",
        overwrite: "auto",
        onComplete: () => {
          exitTweenRef.current = null;
          setNavState({
            activeIndex: nextIndex,
            previousIndex: safeActiveIndex,
            direction,
          });
        },
      });
    },
    [total, safeActiveIndex, prefersReduced]
  );

  const nextSlide = useCallback(
    () => changeDestination(safeActiveIndex + 1, 1),
    [changeDestination, safeActiveIndex]
  );

  const previousSlide = useCallback(
    () => changeDestination(safeActiveIndex - 1, -1),
    [changeDestination, safeActiveIndex]
  );

  // Automatic carousel advance with pause on hover, focus, drag/touch, and hidden tab
  useEffect(() => {
    if (total <= 1 || prefersReduced) return;

    const timer = window.setInterval(() => {
      if (
        document.visibilityState === "hidden" ||
        isHoveredRef.current ||
        isFocusedRef.current ||
        dragRef.current.isDragging ||
        touchSwipeRef.current.tracking
      ) {
        return;
      }
      nextSlide();
    }, 4500);

    return () => window.clearInterval(timer);
  }, [total, prefersReduced, nextSlide]);

  // GSAP entrance timeline synchronized with activeDestination state changes
  useLayoutEffect(() => {
    if (!activeDestination) return;

    const progressRatio = (safeActiveIndex + 1) / Math.max(1, total);

    // On initial mount, set progress bar without jarring entrance jump
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: progressRatio });
      }
      if (mobileProgressRef.current) {
        gsap.set(mobileProgressRef.current, { scaleX: progressRatio });
      }
      return;
    }

    if (prefersReduced) {
      const resetEls = [
        bgActiveRef.current,
        regionRef.current,
        titleRef.current,
        metaRef.current,
        ctaRef.current,
        mobileBgRef.current,
        mobileContentRef.current,
      ].filter(Boolean);
      gsap.set(resetEls, { clearProps: "all", opacity: 1 });
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: progressRatio });
      }
      if (mobileProgressRef.current) {
        gsap.set(mobileProgressRef.current, { scaleX: progressRatio });
      }
      return;
    }

    const ctx = gsap.context(() => {
      enterTlRef.current?.kill();

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });
      enterTlRef.current = tl;

      // 1. Background crossfade & cinematic scale (1.04 -> 1)
      if (bgActiveRef.current) {
        tl.fromTo(
          bgActiveRef.current,
          { opacity: 0, scale: 1.04 },
          { opacity: 1, scale: 1, duration: 0.78, ease: "power2.out", clearProps: "transform" },
          0
        );
      }

      if (bgOverlayRef.current) {
        tl.fromTo(
          bgOverlayRef.current,
          { opacity: 0.88 },
          { opacity: 1, duration: 0.65, ease: "power2.out" },
          0
        );
      }

      // Reset parent containers in case exit tween touched their opacity/y
      const contentContainers = [
        regionRef.current,
        titleRef.current,
        metaRef.current,
        ctaRef.current,
      ].filter(Boolean);
      gsap.set(contentContainers, { opacity: 1, y: 0 });

      // 2. Destination region/city label: subtle fade-in & upward movement
      if (regionRef.current) {
        tl.fromTo(
          regionRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42 },
          0.08
        );
      }

      // 3. Main destination title: smooth word-by-word reveal
      const titleWords = titleRef.current?.querySelectorAll(".js-title-word");
      if (titleWords && titleWords.length > 0) {
        tl.fromTo(
          titleWords,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.14
        );
      } else if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5 },
          0.14
        );
      }

      // 4. Package availability & starting price: staggered fade-in
      const metaItems = metaRef.current?.querySelectorAll(".js-meta-item");
      if (metaItems && metaItems.length > 0) {
        tl.fromTo(
          metaItems,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.07 },
          0.26
        );
      }

      // 5. Explore Destination CTA: subtle upward entrance
      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42, clearProps: "transform" },
          0.34
        );
      }

      // 6. Preview cards: subtle opacity & scale transition
      const previewImgs =
        previewTrackRef.current?.querySelectorAll(".js-preview-img");
      const previewInfos =
        previewTrackRef.current?.querySelectorAll(".js-preview-info");
      if (previewImgs && previewImgs.length > 0) {
        tl.fromTo(
          previewImgs,
          { opacity: 0.72, scale: 1.05 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.035,
            ease: "power2.out",
            clearProps: "transform",
          },
          0.12
        );
      }
      if (previewInfos && previewInfos.length > 0) {
        tl.fromTo(
          previewInfos,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.035 },
          0.18
        );
      }

      // 7. Mobile showcase background & content
      if (mobileBgRef.current) {
        tl.fromTo(
          mobileBgRef.current,
          { opacity: 0.45, scale: 1.04 },
          { opacity: 1, scale: 1, duration: 0.65, ease: "power2.out", clearProps: "transform" },
          0
        );
      }
      if (mobileContentRef.current) {
        tl.fromTo(
          mobileContentRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, clearProps: "transform" },
          0.1
        );
      }

      // 8. Smooth progress bar animation (desktop & mobile)
      if (progressBarRef.current) {
        tl.to(
          progressBarRef.current,
          { scaleX: progressRatio, duration: 0.55, ease: "power3.out" },
          0.05
        );
      }
      if (mobileProgressRef.current) {
        tl.to(
          mobileProgressRef.current,
          { scaleX: progressRatio, duration: 0.55, ease: "power3.out" },
          0.05
        );
      }
    }, showcaseRef);

    return () => ctx.revert();
  }, [activeDestination, safeActiveIndex, total, prefersReduced]);

  // Desktop mouse drag-to-scroll on preview carousel
  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    const carousel = carouselRef.current;
    if (!carousel) return;

    dragRef.current = {
      startX: event.clientX,
      startScrollLeft: carousel.scrollLeft,
      isDragging: true,
      hasMoved: false,
    };
  };

  const handlePointerMove = (event) => {
    if (event.pointerType !== "mouse") return;

    const carousel = carouselRef.current;
    if (!carousel || !dragRef.current.isDragging) return;

    const difference = event.clientX - dragRef.current.startX;

    if (Math.abs(difference) > 6) {
      dragRef.current.hasMoved = true;
    }

    if (dragRef.current.hasMoved) {
      carousel.scrollLeft = dragRef.current.startScrollLeft - difference;
    }
  };

  const endMouseDrag = (event) => {
    const carousel = carouselRef.current;
    if (
      event?.pointerId !== undefined &&
      carousel?.hasPointerCapture?.(event.pointerId)
    ) {
      carousel.releasePointerCapture(event.pointerId);
    }

    dragRef.current.isDragging = false;

    if (dragRef.current.hasMoved) {
      window.setTimeout(() => {
        dragRef.current.hasMoved = false;
      }, 0);
    }
  };

  const handleCardClick = (index) => {
    if (dragRef.current.hasMoved) {
      dragRef.current.hasMoved = false;
      return;
    }

    changeDestination(index, 1);
  };

  // Mobile touch swipe handlers
  const handleTouchStart = (event) => {
    if (total <= 1 || !event.touches[0]) return;
    touchSwipeRef.current = {
      startX: event.touches[0].clientX,
      startY: event.touches[0].clientY,
      tracking: true,
    };
  };

  const handleTouchEnd = (event) => {
    if (!touchSwipeRef.current.tracking || !event.changedTouches[0]) return;
    const dx = event.changedTouches[0].clientX - touchSwipeRef.current.startX;
    const dy = event.changedTouches[0].clientY - touchSwipeRef.current.startY;
    touchSwipeRef.current.tracking = false;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        nextSlide();
      } else {
        previousSlide();
      }
    }
  };

  // Loading state
  if (loading) {
    return (
      <section
        id="destinations"
        className="scroll-mt-28 bg-transparent px-4 py-12 dark:bg-[#F8F0E5] sm:px-6 sm:py-14 md:px-10 lg:py-20"
      >
        <div className="mx-auto max-w-[1450px]">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <div
            className="mt-8 grid min-h-[520px] grid-cols-1 gap-8 rounded-[22px] bg-[#082052] p-8 lg:grid-cols-2"
            aria-busy="true"
            aria-label="Loading destinations"
          >
            <div className="flex flex-col justify-center space-y-4">
              <div className="h-3 w-32 animate-pulse rounded bg-white/15" />
              <div className="h-12 w-3/4 animate-pulse rounded bg-white/15" />
              <div className="h-4 w-full animate-pulse rounded bg-white/15" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-white/15" />
              <div className="mt-4 h-12 w-48 animate-pulse rounded-lg bg-white/20" />
            </div>
            <div className="hidden items-center gap-4 lg:flex">
              <div className="h-72 w-48 animate-pulse rounded-2xl bg-white/10" />
              <div className="h-72 w-48 animate-pulse rounded-2xl bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section
        id="destinations"
        className="scroll-mt-28 bg-transparent px-4 py-16 dark:bg-[#F8F0E5] sm:px-6 md:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-8 text-sm text-[#52627A]">
            Unable to load destinations. Please try again.
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mt-5 min-h-11 rounded-lg bg-[#082052] px-6 py-3 text-xs font-bold tracking-wider text-[#F8F0E5] transition hover:bg-[#164DA0]"
          >
            TRY AGAIN
          </button>
        </div>
      </section>
    );
  }

  // Empty state
  if (!destinations.length) {
    return (
      <section
        id="destinations"
        className="scroll-mt-28 bg-transparent px-4 py-16 dark:bg-[#F8F0E5] sm:px-6 md:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-6 text-sm text-[#52627A]">
            New destinations are coming soon.
          </p>
        </div>
      </section>
    );
  }

  const currentNumber = String(safeActiveIndex + 1).padStart(2, "0");
  const totalNumber = String(destinations.length).padStart(2, "0");
  const activeImage = activeDestination.image?.url;
  const previousImage = previousDestination?.image?.url || activeImage;
  const titleWords = String(activeDestination.name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    <section
      id="destinations"
      className="scroll-mt-28 bg-transparent px-4 py-12 dark:bg-[#F8F0E5] sm:px-6 md:px-10 md:py-14 lg:py-20"
    >
      <RevealSection className="mx-auto max-w-[1450px]">
        {/* Section heading */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end md:mb-6 md:gap-5">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#2868C7] md:mb-3">
              DISCOVER YOUR NEXT JOURNEY
            </p>

            <h2 className="text-[1.75rem] font-bold tracking-[-0.04em] text-[#082052] sm:text-4xl md:text-5xl">
              Places worth exploring.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <p className="max-w-sm text-[13px] font-medium leading-5 text-[#082052]/70 sm:text-right md:text-sm md:leading-6">
              Discover beautiful destinations and make every journey a memorable
              experience.
            </p>
            <Link
              to="/destinations"
              className="btn fx-4 group inline-flex h-10 w-fit items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#082052] px-4 text-[11px] font-bold tracking-[0.06em] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] [--btn-bg:#082052] [--btn-ink:#F8F0E5] [--btn-fill:#164DA0] [--btn-hover-ink:#F8F0E5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] sm:text-xs"
            >
              <span>VIEW ALL DESTINATIONS</span>
              <FiArrowUpRight
                size={14}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        <div
          ref={showcaseRef}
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
        >
          {/* Mobile-only Single-Card Swipeable Showcase (< 768px) */}
          <div className="md:hidden">
            <div
              ref={mobileCardRef}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative overflow-hidden rounded-[20px] bg-[#082052] text-[#F8F0E5]"
            >
              <div className="relative flex min-h-[420px] touch-pan-y flex-col justify-between p-5">
                {/* Background image layers */}
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: previousImage
                      ? `url("${previousImage}")`
                      : "none",
                  }}
                  aria-hidden="true"
                />
                <div
                  ref={mobileBgRef}
                  key={`mobile-bg-${activeDestination._id}`}
                  className="absolute inset-0 bg-cover bg-center will-change-transform"
                  style={{
                    backgroundImage: activeImage
                      ? `url("${activeImage}")`
                      : "none",
                  }}
                  aria-hidden="true"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#06132F]/70 via-[#06132F]/45 to-[#06132F]/95" />

                {/* Top info */}
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-white/85">
                    <FiMapPin className="shrink-0 text-[#80AFFF]" />
                    NEXTRIDE DESTINATIONS
                  </div>
                  <span className="shrink-0 text-xs font-semibold tracking-widest text-white/85">
                    {currentNumber} / {totalNumber}
                  </span>
                </div>

                {/* Card content */}
                <div ref={mobileContentRef} className="relative z-10 mt-auto pt-12">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#80AFFF]">
                    {activeDestination.region}
                  </p>

                  <h3
                    aria-live="polite"
                    className="break-words text-[clamp(1.75rem,7.5vw,2.25rem)] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#F8F0E5]"
                  >
                    {activeDestination.name}
                  </h3>

                  <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-semibold text-white/90">
                    <span className="flex items-center gap-1.5">
                      <FiMapPin className="shrink-0 text-[#80AFFF]" />
                      {activeDestination.totalPackages}{" "}
                      {activeDestination.totalPackages === 1
                        ? "Package"
                        : "Packages"}{" "}
                      Available
                    </span>

                    {activeDestination.startingPrice !== null && (
                      <span className="flex items-center gap-1.5">
                        <FiTag className="shrink-0 text-[#80AFFF]" />
                        Starting {formatINR(activeDestination.startingPrice)}
                      </span>
                    )}
                  </div>

                  <Link
                    to={
                      activeDestination.primaryBookingPath ||
                      `/destinations/${activeDestination.slug}`
                    }
                    className="btn fx-4 mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#F8F0E5] px-5 py-3 text-xs font-bold tracking-wider text-[#082052]"
                  >
                    EXPLORE DESTINATION
                    <FiArrowUpRight size={15} className="shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Mobile slider navigation */}
              <div className="relative z-10 flex items-center gap-3 border-t border-white/15 bg-[#06132F]/90 px-4 py-3.5">
                <button
                  type="button"
                  onClick={previousSlide}
                  disabled={destinations.length <= 1}
                  aria-label="Previous destination"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={destinations.length <= 1}
                  aria-label="Next destination"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowRight size={16} />
                </button>

                <div
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25"
                  role="progressbar"
                  aria-label="Destination progress"
                  aria-valuemin={1}
                  aria-valuemax={destinations.length}
                  aria-valuenow={safeActiveIndex + 1}
                >
                  <div
                    ref={mobileProgressRef}
                    className="h-full w-full origin-left rounded-full bg-[#80AFFF]"
                  />
                </div>

                <span className="shrink-0 text-[11px] font-bold tracking-widest text-white/85">
                  {currentNumber}
                </span>

                <Link
                  to="/packages"
                  className="group hidden shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.06em] text-[#F8F0E5] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#80AFFF] hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] sm:inline-flex"
                >
                  <span>EXPLORE ALL PACKAGES</span>
                  <FiArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-[#80AFFF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* Tablet & Desktop Multi-Card Destination Showcase (>= 768px) */}
          <div className="relative hidden min-h-[600px] w-full overflow-hidden rounded-[22px] bg-[#082052] text-[#F8F0E5] md:block lg:min-h-[640px]">
            {/* Previous background image (prevents blank frames during crossfade) */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: previousImage
                  ? `url("${previousImage}")`
                  : "none",
              }}
              aria-hidden="true"
            />

            {/* Active background image (crossfades + scales in via GSAP) */}
            <div
              ref={bgActiveRef}
              key={`bg-${activeDestination._id}`}
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{
                backgroundImage: activeImage ? `url("${activeImage}")` : "none",
              }}
              aria-hidden="true"
            />

            {/* Consistent readability overlays */}
            <div ref={bgOverlayRef} className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-r from-[#06132F]/92 via-[#06132F]/60 to-[#06132F]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/90 via-transparent to-[#06132F]/25" />
            </div>

            {/* Main content */}
            <div className="relative z-10 flex min-h-[600px] flex-col justify-between px-10 py-10 lg:min-h-[640px] lg:px-14">
              {/* Top information */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-white/85">
                  <FiMapPin className="shrink-0 text-[#80AFFF]" />
                  NEXTRIDE DESTINATIONS
                </div>

                <span className="shrink-0 text-xs font-semibold tracking-widest text-white/85">
                  {currentNumber} / {totalNumber}
                </span>
              </div>

              {/* Main grid */}
              <div className="grid flex-1 grid-cols-1 items-center gap-8 py-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
                {/* Destination details */}
                <div className="w-full min-w-0 max-w-xl self-center">
                  <p
                    ref={regionRef}
                    className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#80AFFF]"
                  >
                    {activeDestination.region}
                  </p>

                  <h3
                    ref={titleRef}
                    aria-live="polite"
                    className="break-words text-[clamp(2rem,5.5vw,4.25rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#F8F0E5]"
                  >
                    {titleWords.map((word, idx) => (
                      <span
                        key={`${activeDestination._id}-word-${idx}`}
                        className="mr-[0.24em] inline-block overflow-hidden align-bottom last:mr-0"
                      >
                        <span className="js-title-word inline-block">
                          {word}
                        </span>
                      </span>
                    ))}
                  </h3>

                  {/* Travel metadata */}
                  <div
                    ref={metaRef}
                    className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-white/90"
                  >
                    <span className="js-meta-item flex items-center gap-2">
                      <FiMapPin className="shrink-0 text-[#80AFFF]" />
                      {activeDestination.totalPackages}{" "}
                      {activeDestination.totalPackages === 1
                        ? "Package"
                        : "Packages"}{" "}
                      Available
                    </span>

                    {activeDestination.startingPrice !== null && (
                      <span className="js-meta-item flex items-center gap-2">
                        <FiTag className="shrink-0 text-[#80AFFF]" />
                        Starting {formatINR(activeDestination.startingPrice)}
                      </span>
                    )}
                  </div>

                  {/* Explore destination */}
                  <div ref={ctaRef} className="mt-7 inline-block">
                    <Link
                      to={
                        activeDestination.primaryBookingPath ||
                        `/destinations/${activeDestination.slug}`
                      }
                      className="btn fx-4 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#F8F0E5] px-6 py-3.5 text-xs font-bold tracking-wider text-[#082052]"
                    >
                      EXPLORE DESTINATION
                      <FiArrowUpRight size={16} className="shrink-0" />
                    </Link>
                  </div>
                </div>

                {/* Preview carousel */}
                {previewDestinations.length > 0 && (
                  <div className="w-full min-w-0 max-w-full overflow-hidden self-center lg:justify-self-end">
                    <div
                      ref={carouselRef}
                      className="destination-carousel"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={endMouseDrag}
                      onPointerCancel={endMouseDrag}
                      onLostPointerCapture={endMouseDrag}
                      onClickCapture={(event) => {
                        if (dragRef.current.hasMoved) {
                          event.preventDefault();
                          event.stopPropagation();
                          dragRef.current.hasMoved = false;
                        }
                      }}
                      aria-label="Destination previews"
                    >
                      <div
                        ref={previewTrackRef}
                        className="destination-carousel-track"
                      >
                        {previewDestinations.map((destination) => (
                          <DestinationPreviewCard
                            key={destination._id}
                            destination={destination}
                            onSelect={() =>
                              handleCardClick(destination.originalIndex)
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-3 text-right text-[10px] font-semibold tracking-widest text-white/65">
                      SWIPE OR DRAG TO EXPLORE
                    </p>
                  </div>
                )}
              </div>

              {/* Slider navigation */}
              <div className="flex items-center gap-4 border-t border-white/20 pt-5">
                <button
                  type="button"
                  onClick={previousSlide}
                  disabled={destinations.length <= 1}
                  aria-label="Previous destination"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowLeft size={17} />
                </button>

                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={destinations.length <= 1}
                  aria-label="Next destination"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowRight size={17} />
                </button>

                {/* Progress indicator */}
                <div
                  className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25"
                  role="progressbar"
                  aria-label="Destination progress"
                  aria-valuemin={1}
                  aria-valuemax={destinations.length}
                  aria-valuenow={safeActiveIndex + 1}
                >
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left rounded-full bg-[#80AFFF]"
                  />
                </div>

                <span className="shrink-0 text-[11px] font-bold tracking-widest text-white/85">
                  {currentNumber}
                </span>

                <Link
                  to="/packages"
                  className="group hidden shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.06em] text-[#F8F0E5] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#80AFFF] hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] sm:inline-flex"
                >
                  <span>EXPLORE ALL PACKAGES</span>
                  <FiArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-[#80AFFF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-medium text-[#082052]/65">
          Select a card or drag to explore destinations
        </p>
      </RevealSection>
    </section>
  );
}
