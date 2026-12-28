import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiMapPin,
  FiClock,
  FiArrowUpRight,
  FiCompass,
} from "react-icons/fi";

import useLocalPackages from "../../../hooks/useLocalPackages";

function DestinationPreviewCard({ destination, onSelect }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = destination.image?.url;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Explore ${destination.packageName}`}
      className="destination-preview group relative"
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={destination.packageName}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#082052] text-white/40">
          <FiCompass size={28} />
        </div>
      )}

      <div className="destination-preview-overlay" />

      <div className="destination-preview-info">
        <p className="hidden text-[8px] font-bold tracking-widest text-[#80AFFF] sm:block">
          LOCAL PACKAGE
        </p>

        <h4 className="line-clamp-2 text-sm font-bold leading-snug text-[#F8F0E5] sm:text-base">
          {destination.packageName}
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
  const {
    packages,
    loading,
    error,
    refresh,
  } = useLocalPackages({
    page: 1,
    limit: 10,
  });

  const [activeIndex, setActiveIndex] = useState(0);

  const carouselRef = useRef(null);

  const dragRef = useRef({
    startX: 0,
    startScrollLeft: 0,
    isDragging: false,
    hasMoved: false,
  });

  const safeActiveIndex =
    packages.length > 0 && activeIndex < packages.length ? activeIndex : 0;

  const activeDestination = packages[safeActiveIndex];

  const previewDestinations = packages
    .map((destination, index) => ({
      ...destination,
      originalIndex: index,
    }))
    .filter((destination) => destination.originalIndex !== safeActiveIndex);

  const changeDestination = (index) => {
    if (!packages.length) return;

    const nextIndex = (index + packages.length) % packages.length;
    setActiveIndex(nextIndex);

    carouselRef.current?.scrollTo({
      left: 0,
      behavior: "smooth",
    });
  };

  const nextSlide = () => changeDestination(safeActiveIndex + 1);
  const previousSlide = () => changeDestination(safeActiveIndex - 1);

  const handlePointerDown = (event) => {
    // Only manage manual drag for mouse pointers; let touch use native horizontal swipe.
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

    changeDestination(index);
  };

  // Loading state
  if (loading) {
    return (
      <section
        id="destinations"
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 sm:px-6 md:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px]">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <div className="mt-8 flex min-h-[420px] items-center justify-center rounded-[22px] bg-[#082052]">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#80AFFF]" />
              <p className="mt-4 text-sm font-medium text-[#F8F0E5]/75">
                Discovering destinations...
              </p>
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
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 sm:px-6 md:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-8 text-sm text-[#082052]/70">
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
  if (!packages.length) {
    return (
      <section
        id="destinations"
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 sm:px-6 md:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-6 text-sm text-[#082052]/70">
            New local destinations are coming soon.
          </p>
        </div>
      </section>
    );
  }

  const currentNumber = String(safeActiveIndex + 1).padStart(2, "0");
  const totalNumber = String(packages.length).padStart(2, "0");
  const activeImage = activeDestination.image?.url;

  return (
    <section
      id="destinations"
      className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 sm:px-6 md:px-10 lg:py-24"
    >
      <div className="mx-auto max-w-[1450px]">
        {/* Section heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
              DISCOVER YOUR NEXT JOURNEY
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.04em] text-[#082052] sm:text-5xl">
              Places worth exploring.
            </h2>
          </div>

          <p className="max-w-sm text-sm font-medium leading-6 text-[#082052]/70">
            Discover beautiful destinations and make every journey a memorable
            experience.
          </p>
        </div>

        {/* Main destination slider */}
        <div className="relative min-h-[640px] w-full overflow-hidden rounded-[22px] bg-[#082052] text-[#F8F0E5] md:min-h-[600px] lg:min-h-[640px]">
          {/* Background image */}
          <div
            key={activeDestination._id}
            className="destination-background absolute inset-0"
            style={{
              backgroundImage: activeImage ? `url("${activeImage}")` : "none",
            }}
            aria-hidden="true"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#06132F]/92 via-[#06132F]/60 to-[#06132F]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/90 via-transparent to-[#06132F]/25" />

          {/* Main content */}
          <div
            key={`content-${activeDestination._id}`}
            className="destination-content relative z-10 flex min-h-[640px] flex-col justify-between px-5 pb-6 pt-7 sm:px-8 md:min-h-[600px] md:px-10 md:py-10 lg:min-h-[640px] lg:px-14"
          >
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
                <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#80AFFF]">
                  SAMBALPUR &amp; ODISHA
                </p>

                <h3
                  aria-live="polite"
                  className="break-words text-[clamp(2rem,5.5vw,4.25rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#F8F0E5]"
                >
                  {activeDestination.packageName}
                </h3>

                <p className="mt-4 text-sm font-semibold text-white/95 sm:text-base md:text-lg">
                  Explore the destination with NEXTRIDE.
                </p>

                {/* Duration and included distance */}
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-white/90">
                  <span className="flex items-center gap-2">
                    <FiClock className="shrink-0 text-[#80AFFF]" />
                    {activeDestination.durationHours} Hours
                  </span>

                  <span className="flex items-center gap-2">
                    <FiMapPin className="shrink-0 text-[#80AFFF]" />
                    {activeDestination.includedKm} KM Included
                  </span>
                </div>

                {/* Explore packages */}
                <Link
                  to={`/packages?destination=${encodeURIComponent(activeDestination.packageName)}`}
                  className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#F8F0E5] px-6 py-3.5 text-xs font-bold tracking-wider text-[#082052] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF]"
                >
                  EXPLORE PACKAGES
                  <FiArrowUpRight size={16} className="shrink-0" />
                </Link>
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
                    <div className="destination-carousel-track">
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
            <div className="flex items-center gap-3 border-t border-white/20 pt-5 sm:gap-4">
              <button
                type="button"
                onClick={previousSlide}
                disabled={packages.length <= 1}
                aria-label="Previous destination"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#082052] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiArrowLeft size={17} />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                disabled={packages.length <= 1}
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
                aria-valuemax={packages.length}
                aria-valuenow={safeActiveIndex + 1}
              >
                <div
                  className="h-full rounded-full bg-[#80AFFF] transition-all duration-500"
                  style={{
                    width: `${((safeActiveIndex + 1) / packages.length) * 100}%`,
                  }}
                />
              </div>

              <span className="shrink-0 text-[11px] font-bold tracking-widest text-white/85">
                {currentNumber}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-medium text-[#082052]/65">
          Select a card or drag to explore destinations
        </p>
      </div>
    </section>
  );
}
