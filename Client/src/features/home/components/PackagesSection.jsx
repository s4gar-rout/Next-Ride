import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiClock,
  FiCompass,
  FiRefreshCw,
} from "react-icons/fi";

import useTourPackages from "../../../hooks/useTourPackages";
import { RevealSection } from "../../../components/MotionPrimitives";

const STACK_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

function getPackageMeta(item) {
  const availableCars = Array.isArray(item.availableCars)
    ? item.availableCars
    : [];

  const prices = availableCars
    .map((entry) => Number(entry.packagePrice))
    .filter((price) => Number.isFinite(price) && price >= 0);

  const startingPrice = prices.length > 0 ? Math.min(...prices) : null;

  return {
    formattedPrice:
      startingPrice !== null
        ? `₹${startingPrice.toLocaleString("en-IN")}`
        : "Enquire",
    carCount: availableCars.length,
  };
}

function getStackTransform(offset, total, isCompact, prefersReduced) {
  if (offset === 0) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      zIndex: total + 2,
    };
  }

  if (offset === 1) {
    return {
      x: isCompact ? -14 : -42,
      y: isCompact ? 10 : 14,
      scale: 0.93,
      rotateY: prefersReduced ? 0 : 4,
      opacity: 0.85,
      zIndex: total + 1,
    };
  }

  if (offset === 2) {
    return {
      x: isCompact ? -26 : -80,
      y: isCompact ? 20 : 28,
      scale: 0.86,
      rotateY: prefersReduced ? 0 : 7,
      opacity: 0.65,
      zIndex: total,
    };
  }

  return {
    x: isCompact ? -34 : -96,
    y: isCompact ? 26 : 34,
    scale: 0.8,
    rotateY: prefersReduced ? 0 : 8,
    opacity: 0,
    zIndex: Math.max(1, total - offset),
  };
}

function StackedPackageCard({
  item,
  offset,
  total,
  isCompact,
  prefersReduced,
  swipeOutDir = 0,
  onSwipeNext,
  onSwipePrev,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const didDragRef = useRef(false);
  const dragX = useMotionValue(0);
  const dragOpacity = useTransform(dragX, [-220, 0, 220], [0.45, 1, 0.45]);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-8, 0, 8]);

  const isActive = offset === 0;
  const isSwipingOut = isActive && swipeOutDir !== 0;
  const imageUrl = item.image?.url;
  const { formattedPrice, carCount } = getPackageMeta(item);
  const stackPose = getStackTransform(offset, total, isCompact, prefersReduced);

  const animatePose = isSwipingOut
    ? {
        x: swipeOutDir * (isCompact ? 185 : 270),
        y: -10,
        scale: 0.96,
        rotateY: 0,
        rotateZ: swipeOutDir * 8,
        opacity: 0,
      }
    : {
        x: stackPose.x,
        y: stackPose.y,
        scale: stackPose.scale,
        rotateY: stackPose.rotateY,
        rotateZ: 0,
        opacity: stackPose.opacity,
      };

  return (
    <motion.article
      style={{
        x: dragX,
        zIndex: isSwipingOut ? total + 6 : stackPose.zIndex,
        transformPerspective: 1200,
      }}
      initial={false}
      animate={animatePose}
      transition={
        prefersReduced
          ? { duration: 0 }
          : isSwipingOut
            ? { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            : STACK_SPRING
      }
      drag={isActive && total > 1 && !prefersReduced ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.42}
      whileDrag={isActive ? { cursor: "grabbing" } : undefined}
      onDragStart={() => {
        didDragRef.current = true;
      }}
      onDragEnd={(_event, info) => {
        const swipedLeft = info.offset.x < -60 || info.velocity.x < -400;
        const swipedRight = info.offset.x > 60 || info.velocity.x > 400;

        if (swipedLeft) {
          onSwipeNext(true);
        } else if (swipedRight) {
          onSwipePrev(true);
        }

        window.setTimeout(() => {
          didDragRef.current = false;
        }, 0);
      }}
      onClickCapture={(event) => {
        if (didDragRef.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      aria-hidden={!isActive}
      className={`absolute inset-0 overflow-hidden rounded-[22px] bg-[#082052] shadow-2xl shadow-black/35 ${
        isActive
          ? total > 1 && !prefersReduced
            ? "cursor-grab select-none"
            : ""
          : "pointer-events-none select-none"
      }`}
    >
      <motion.div
        style={{
          opacity: isActive && !prefersReduced ? dragOpacity : 1,
          rotate: isActive && !prefersReduced ? dragRotate : 0,
        }}
        className="relative flex h-full flex-col justify-between p-5 sm:p-6"
      >
        {/* Background image */}
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={`${item.packageName} - ${item.destination}`}
            loading="lazy"
            decoding="async"
            draggable="false"
            onError={() => setImageFailed(true)}
            className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 -z-20 flex items-center justify-center bg-[#082052] text-white/40">
            <FiCompass size={48} />
          </div>
        )}

        {/* Readability overlay */}
        <div
          className={`pointer-events-none absolute inset-0 -z-10 ${
            isActive
              ? "bg-gradient-to-b from-[#06132F]/80 via-[#06132F]/35 to-[#06132F]/95"
              : "bg-[#06132F]/60"
          }`}
        />

        {isActive ? (
          <>
            {/* Top content */}
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#AFCBFF]">
                {item.destination?.toUpperCase()}
              </p>

              <h3 className="mt-2 text-2xl font-bold leading-[1.08] tracking-[-0.03em] text-[#F8F0E5] sm:text-3xl">
                {item.packageName}
              </h3>

              {item.description && (
                <p className="mt-2.5 line-clamp-3 max-w-[360px] text-xs font-medium leading-5 text-white/85 sm:text-[13px]">
                  {item.description}
                </p>
              )}
            </div>

            {/* Bottom group: duration, price, vehicles, CTA */}
            <div className="mt-auto pt-6">
              <div className="mb-4 text-[#F8F0E5]">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white/90">
                  <FiClock size={14} className="shrink-0 text-[#80AFFF]" />
                  <span>{item.duration || "Duration on request"}</span>
                </div>

                <p className="text-[11px] font-medium text-white/75">
                  Starting package price
                </p>

                <h4 className="mt-0.5 text-3xl font-bold tracking-tight">
                  {formattedPrice}
                </h4>

                {carCount > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-white/80">
                    Available with {carCount} {carCount === 1 ? "car" : "cars"}
                  </p>
                )}
              </div>

              <Link
                to={`/packages/${item._id}`}
                draggable="false"
                className="nex-package-glass-btn flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-xs font-bold tracking-wider"
              >
                <span>VIEW PACKAGE</span>
                <FiArrowRight size={15} className="shrink-0" />
              </Link>
            </div>
          </>
        ) : null}
      </motion.div>
    </motion.article>
  );
}

export default function PackagesSection({ dark = true }) {
  const {
    packages,
    loading,
    error,
    refresh,
  } = useTourPackages({ page: 1, limit: 6 });

  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeOutDir, setSwipeOutDir] = useState(0);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );
  const lastStepTimeRef = useRef(0);
  const swipeTimerRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    const handleResize = () => {
      setIsCompact(window.innerWidth < 640);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (swipeTimerRef.current) {
        window.clearTimeout(swipeTimerRef.current);
      }
    };
  }, []);

  const total = packages.length;
  const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;

  const stepCarousel = useCallback(
    (delta, immediate = false) => {
      if (total <= 1) return;
      const now = performance.now();
      if (now - lastStepTimeRef.current < 320) return;
      lastStepTimeRef.current = now;

      if (immediate || prefersReduced) {
        if (swipeTimerRef.current) {
          window.clearTimeout(swipeTimerRef.current);
          swipeTimerRef.current = null;
        }
        setSwipeOutDir(0);
        setActiveIndex((prev) => {
          const base = prev < total ? prev : 0;
          return (base + delta + total) % total;
        });
        return;
      }

      if (swipeTimerRef.current) {
        window.clearTimeout(swipeTimerRef.current);
      }

      setSwipeOutDir(delta > 0 ? -1 : 1);
      swipeTimerRef.current = window.setTimeout(() => {
        swipeTimerRef.current = null;
        setSwipeOutDir(0);
        setActiveIndex((prev) => {
          const base = prev < total ? prev : 0;
          return (base + delta + total) % total;
        });
      }, 280);
    },
    [total, prefersReduced]
  );

  const goNext = useCallback(
    (immediate = false) => stepCarousel(1, immediate),
    [stepCarousel]
  );
  const goPrev = useCallback(
    (immediate = false) => stepCarousel(-1, immediate),
    [stepCarousel]
  );

  // Automatic card-stack advance with pause on hover, focus, and hidden tab
  useEffect(() => {
    if (total <= 1 || prefersReduced) return;

    const timer = window.setInterval(() => {
      if (
        document.visibilityState === "hidden" ||
        isHoveredRef.current ||
        isFocusedRef.current
      ) {
        return;
      }
      goNext();
    }, 4500);

    return () => window.clearInterval(timer);
  }, [total, prefersReduced, goNext]);

  const sectionText = dark ? "text-[#F8F0E5]/70" : "text-[#52627A]";

  const cardStyle = dark
    ? "border-white/12 bg-[#082052]"
    : "border-[#082052]/12 bg-white shadow-[0_6px_20px_rgba(8,32,82,0.04)]";

  const navButtonClass = dark
    ? "border-white/25 text-[#F8F0E5] hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052]"
    : "border-[#082052]/20 text-[#082052] hover:border-[#082052] hover:bg-[#082052] hover:text-[#F8F0E5]";

  return (
    <section
      id="packages"
      className={`scroll-mt-28 overflow-x-hidden bg-transparent px-4 py-12 transition-colors duration-300 sm:px-6 sm:py-16 md:px-10 lg:py-20 ${
        dark ? "text-[#F8F0E5]" : "text-[#082052]"
      }`}
    >
      <RevealSection className="mx-auto max-w-[1450px]">
        {/* Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
          <div>
            <p
              className={`mb-3 text-[10px] font-bold tracking-[0.2em] ${
                dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
            >
              MADE FOR YOUR JOURNEY
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
              Explore tour packages.
            </h2>

            <p
              className={`mt-3 max-w-lg text-sm font-medium leading-6 ${sectionText}`}
            >
              Discover beautiful destinations, choose your preferred car and
              enjoy comfortable chauffeur-driven journeys.
            </p>
          </div>

          <Link
            to="/packages"
            className={`btn fx-4 group inline-flex h-10 w-fit items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[11px] font-bold tracking-[0.06em] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] sm:text-xs ${
              dark
                ? "border-white/20 [--btn-bg:rgba(255,255,255,0.1)] [--btn-ink:#F8F0E5] [--btn-fill:#80AFFF] [--btn-hover-ink:#082052]"
                : "border-[#082052] [--btn-bg:#082052] [--btn-ink:#F8F0E5] [--btn-fill:#164DA0] [--btn-hover-ink:#F8F0E5]"
            }`}
          >
            <span>VIEW ALL PACKAGES</span>
            <FiArrowUpRight
              size={14}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div
            className="mx-auto w-full max-w-[540px] px-2"
            aria-busy="true"
            aria-label="Loading tour packages"
          >
            <div className="min-h-[470px] animate-pulse rounded-[22px] bg-current/10 sm:min-h-[510px]" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
            role="alert"
          >
            <FiAlertCircle size={32} className="mb-4 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">Unable to load tour packages</h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>{error}</p>

            <button
              type="button"
              onClick={refresh}
              className="mt-6 flex min-h-11 items-center gap-2 rounded-lg bg-[#2868C7] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1C4E9C]"
            >
              <FiRefreshCw size={15} />
              TRY AGAIN
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && packages.length === 0 && (
          <div
            className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${cardStyle}`}
          >
            <FiCompass size={38} className="mb-5 text-[#80AFFF]" />

            <h3 className="text-xl font-bold">
              New journeys are coming soon.
            </h3>

            <p className={`mt-2 max-w-md text-sm ${sectionText}`}>
              We are preparing our tour packages. Please check back soon for
              available journeys.
            </p>

            <Link
              to="/contact"
              className={`mt-6 rounded-lg border px-5 py-3 text-sm font-bold transition ${
                dark
                  ? "border-[#80AFFF]/40 text-[#80AFFF] hover:bg-[#80AFFF]/10"
                  : "border-[#082052]/25 text-[#082052] hover:bg-[#082052]/5"
              }`}
            >
              CONTACT US
            </Link>
          </div>
        )}

        {/* 3D Stacked Card Carousel */}
        {!loading && !error && packages.length > 0 && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Tour packages"
            tabIndex={0}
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
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                goNext();
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                goPrev();
              }
            }}
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF]"
          >
            <div
              className={`mx-auto w-full max-w-[540px] ${
                total > 1 ? "pl-6 sm:pl-16" : ""
              }`}
            >
              <div className="relative h-[470px] w-full sm:h-[510px]">
                {packages.map((item, index) => {
                  const offset = (index - safeActiveIndex + total) % total;
                  return (
                    <StackedPackageCard
                      key={item._id}
                      item={item}
                      offset={offset}
                      total={total}
                      isCompact={isCompact}
                      prefersReduced={Boolean(prefersReduced)}
                      swipeOutDir={offset === 0 ? swipeOutDir : 0}
                      onSwipeNext={goNext}
                      onSwipePrev={goPrev}
                    />
                  );
                })}
              </div>

              {/* Navigation Controls */}
              {total > 1 && (
                <div className="mt-7 flex items-center justify-between gap-4 sm:mt-8">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => goPrev(false)}
                      aria-label="Previous tour package"
                      className={`grid h-11 w-11 place-items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${navButtonClass}`}
                    >
                      <FiArrowLeft size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => goNext(false)}
                      aria-label="Next tour package"
                      className={`grid h-11 w-11 place-items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${navButtonClass}`}
                    >
                      <FiArrowRight size={17} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2" role="tablist" aria-label="Select tour package">
                    {packages.map((pkg, idx) => {
                      const active = idx === safeActiveIndex;
                      return (
                        <button
                          key={pkg._id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`View ${pkg.packageName}`}
                          onClick={() => setActiveIndex(idx)}
                          className={`h-2 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
                            active
                              ? "w-7 bg-[#80AFFF]"
                              : dark
                                ? "w-2 bg-white/30 hover:bg-white/55"
                                : "w-2 bg-[#082052]/25 hover:bg-[#082052]/45"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <span
                    className={`text-xs font-bold tracking-widest ${sectionText}`}
                    aria-live="polite"
                  >
                    {String(safeActiveIndex + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                </div>
              )}

              {total > 1 && (
                <p
                  className={`mt-3 text-center text-[10px] font-semibold tracking-[0.18em] ${sectionText}`}
                >
                  SWIPE OR DRAG CARD
                </p>
              )}
            </div>
          </div>
        )}
      </RevealSection>
    </section>
  );
}
