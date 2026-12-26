
import { useRef, useState, useEffect } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiMapPin,
  FiClock,
  FiArrowUpRight,
} from "react-icons/fi";

import useLocalPackages from "../../../hooks/useLocalPackages";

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

  // Keep active slide valid when API data changes.
  useEffect(() => {
    if (activeIndex >= packages.length) {
      setActiveIndex(0);
    }
  }, [packages.length, activeIndex]);

  const activeDestination = packages[activeIndex];

  const previewDestinations = packages
    .map((destination, index) => ({
      ...destination,
      originalIndex: index,
    }))
    .filter((destination) => destination.originalIndex !== activeIndex);

  const changeDestination = (index) => {
    if (!packages.length) return;

    const nextIndex =
      (index + packages.length) % packages.length;

    setActiveIndex(nextIndex);

    carouselRef.current?.scrollTo({
      left: 0,
      behavior: "smooth",
    });
  };

  const nextSlide = () => changeDestination(activeIndex + 1);
  const previousSlide = () => changeDestination(activeIndex - 1);

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const carousel = carouselRef.current;
    if (!carousel) return;

    dragRef.current = {
      startX: event.clientX,
      startScrollLeft: carousel.scrollLeft,
      isDragging: true,
      hasMoved: false,
    };

    if (event.pointerType === "mouse") {
      carousel.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event) => {
    const carousel = carouselRef.current;

    if (!carousel || !dragRef.current.isDragging) return;

    const difference = event.clientX - dragRef.current.startX;

    if (Math.abs(difference) > 6) {
      dragRef.current.hasMoved = true;
    }

    if (dragRef.current.hasMoved) {
      carousel.scrollLeft =
        dragRef.current.startScrollLeft - difference;
    }
  };

  const handlePointerUp = () => {
    dragRef.current.isDragging = false;
  };

  const handlePointerCancel = () => {
    dragRef.current.isDragging = false;
    dragRef.current.hasMoved = false;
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
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 md:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px]">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-4xl font-bold tracking-[-0.065em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <div className="mt-8 flex min-h-[400px] items-center justify-center rounded-[22px] bg-[#06132F]">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#80AFFF]" />
              <p className="mt-4 text-sm font-medium text-white/70">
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
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 md:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-4xl font-bold tracking-[-0.065em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-8 text-sm text-[#53647D]">
            Unable to load destinations. Please try again.
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mt-5 rounded-lg bg-[#082052] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#2868C7]"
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
        className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 md:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-[1450px] text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-4xl font-bold tracking-[-0.065em] text-[#082052] sm:text-5xl">
            Places worth exploring.
          </h2>

          <p className="mt-6 text-sm text-[#53647D]">
            New local destinations are coming soon.
          </p>
        </div>
      </section>
    );
  }

  const currentNumber = String(activeIndex + 1).padStart(2, "0");
  const totalNumber = String(packages.length).padStart(2, "0");

  const activeImage = activeDestination.image?.url;

  return (
    <section
      id="destinations"
      className="scroll-mt-28 bg-[#F8F0E5] px-4 py-16 md:px-8 lg:px-10 lg:py-24"
    >
      <div className="mx-auto max-w-[1450px]">

        {/* Section heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.2em] text-[#2868C7]">
              DISCOVER YOUR NEXT JOURNEY
            </p>

            <h2 className="text-4xl font-bold tracking-[-0.065em] text-[#082052] sm:text-5xl">
              Places worth exploring.
            </h2>
          </div>

          <p className="max-w-sm text-sm font-medium leading-6 text-[#53647D]">
            Discover beautiful destinations and make every journey
            a memorable experience.
          </p>
        </div>

        {/* Main destination slider */}
        <div className="relative min-h-[720px] overflow-hidden rounded-[22px] bg-[#06132F] text-white md:min-h-[620px] lg:min-h-[650px]">

          {/* Background image */}
          <div
            key={activeDestination._id}
            className="destination-background absolute inset-0"
            style={{
              backgroundImage: activeImage
                ? `url("${activeImage}")`
                : "none",
            }}
            aria-hidden="true"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#06132F]/90 via-[#06132F]/55 to-[#06132F]/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#06132F]/90 via-transparent to-[#06132F]/20" />

          {/* Main content */}
          <div
            key={`content-${activeDestination._id}`}
            className="destination-content relative z-10 flex min-h-[720px] flex-col justify-between px-6 pb-6 pt-8 md:min-h-[620px] md:px-10 md:py-10 lg:min-h-[650px] lg:px-14 lg:py-10"
          >

            {/* Top information */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-white/80">
                <FiMapPin className="text-[#80AFFF]" />
                NEXTRIDE DESTINATIONS
              </div>

              <span className="text-xs font-semibold tracking-widest text-white/80">
                {currentNumber} / {totalNumber}
              </span>
            </div>

            {/* Main grid */}
            <div className="grid flex-1 grid-cols-1 items-center gap-10 py-9 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">

              {/* Destination details */}
              <div className="w-full max-w-xl self-center">
                <p className="mb-4 text-[10px] font-bold tracking-[0.2em] text-[#80AFFF]">
                  SAMBALPUR & ODISHA
                </p>

                <h3
                  aria-live="polite"
                  className="text-5xl font-extrabold leading-[0.98] tracking-[-0.075em] sm:text-6xl lg:text-7xl"
                >
                  {activeDestination.packageName}
                </h3>

                <p className="mt-5 text-base font-semibold text-white/95 md:text-lg">
                  Explore the destination with NEXTRIDE.
                </p>

                {/* Duration and included distance */}
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-white/85">
                  <span className="flex items-center gap-2">
                    <FiClock className="text-[#80AFFF]" />
                    {activeDestination.durationHours} Hours
                  </span>

                  <span className="flex items-center gap-2">
                    <FiMapPin className="text-[#80AFFF]" />
                    {activeDestination.includedKm} KM Included
                  </span>
                </div>

                {/* Explore packages */}
                <a
                  href="#packages"
                  className="mt-8 inline-flex items-center gap-4 rounded-lg bg-[#F8F0E5] px-6 py-4 text-xs font-bold text-[#082052] transition hover:bg-[#80AFFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF]"
                >
                  EXPLORE PACKAGES
                  <FiArrowUpRight size={16} />
                </a>
              </div>

              {/* Preview carousel */}
              <div className="w-full min-w-0 self-center lg:justify-self-end">
                <div
                  ref={carouselRef}
                  className="destination-carousel"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  onLostPointerCapture={handlePointerCancel}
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
                      <button
                        key={destination._id}
                        type="button"
                        onClick={() =>
                          handleCardClick(destination.originalIndex)
                        }
                        aria-label={`Explore ${destination.packageName}`}
                        className="destination-preview group relative"
                      >
                        <img
                          src={destination.image?.url}
                          alt={destination.packageName}
                          loading="lazy"
                          decoding="async"
                          draggable="false"
                        />

                        <div className="destination-preview-overlay" />

                        <div className="destination-preview-info">
                          <p className="hidden text-[8px] font-bold tracking-widest text-[#80AFFF] sm:block">
                            LOCAL PACKAGE
                          </p>

                          <h4 className="text-sm font-bold text-white sm:text-base">
                            {destination.packageName}
                          </h4>

                          <span className="mt-2 hidden items-center gap-1 text-[9px] font-semibold text-white/75 sm:flex">
                            EXPLORE <FiArrowUpRight />
                          </span>
                        </div>

                        <div className="destination-preview-border" />
                      </button>
                    ))}
                  </div>
                </div>

                <p className="mt-3 text-right text-[10px] font-semibold tracking-widest text-white/60">
                  DRAG TO EXPLORE
                </p>
              </div>
            </div>

            {/* Slider navigation */}
            <div className="flex items-center gap-4 border-t border-white/20 pt-5">
              <button
                type="button"
                onClick={previousSlide}
                aria-label="Previous destination"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#06132F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF]"
              >
                <FiArrowLeft size={17} />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next destination"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition hover:border-[#80AFFF] hover:bg-[#80AFFF] hover:text-[#06132F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80AFFF]"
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
                aria-valuenow={activeIndex + 1}
              >
                <div
                  className="h-full rounded-full bg-[#70A8FF] transition-all duration-700"
                  style={{
                    width: `${((activeIndex + 1) / packages.length) * 100}%`,
                  }}
                />
              </div>

              <span className="text-[11px] font-bold tracking-widest text-white/80">
                {currentNumber}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-medium text-[#65748B]">
          Select a card or drag to explore destinations
        </p>
      </div>
    </section>
  );
}
