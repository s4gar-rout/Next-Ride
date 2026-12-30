import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Lenis from "lenis";

const HEADER_OFFSET = -96;

const scrollToElement = (lenis, target, immediate = false) => {
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, {
      offset: HEADER_OFFSET,
      immediate,
    });
    return;
  }

  const top =
    target.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: immediate ? "auto" : "smooth",
  });
};

const resetScrollToTop = (lenis) => {
  window.scrollTo(0, 0);
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
  }
};

export default function SmoothScrollManager() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const lenisRef = useRef(null);

  // Disable native browser scroll restoration so React Router + Lenis stay in sync
  useEffect(() => {
    if (!("scrollRestoration" in window.history)) return undefined;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  // Initialize a single Lenis instance at root, respecting prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const setup = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }

      if (mediaQuery.matches) {
        return;
      }

      const lenis = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1,
        prevent: (node) =>
          Boolean(
            node?.closest?.('[role="dialog"], [role="menu"], [data-lenis-prevent]')
          ),
      });

      lenisRef.current = lenis;

      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    setup();
    mediaQuery.addEventListener("change", setup);

    return () => {
      mediaQuery.removeEventListener("change", setup);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  // Handle route changes & hash anchor scrolling
  useEffect(() => {
    const lenis = lenisRef.current;

    if (hash && hash !== "#home") {
      const targetId = decodeURIComponent(hash.slice(1));
      let attempts = 0;
      let timerId = null;

      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          scrollToElement(lenis, el);
          return;
        }
        if (attempts < 10) {
          attempts += 1;
          timerId = window.setTimeout(tryScroll, 50);
        }
      };

      const frameId = requestAnimationFrame(tryScroll);
      return () => {
        cancelAnimationFrame(frameId);
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }

    // Always start Home at top on initial load, normal navigation, or returning from other pages
    if (pathname === "/" || navigationType !== "POP") {
      resetScrollToTop(lenis);
    }
  }, [pathname, hash, navigationType]);

  // Smoothly scroll when clicking a hash link pointing to the current route
  useEffect(() => {
    const handleClick = (event) => {
      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;

      const linkPath = href.slice(0, hashIndex) || pathname;
      const linkHash = href.slice(hashIndex + 1);
      if (!linkHash || linkPath !== pathname) return;

      if (linkHash === "home") {
        event.preventDefault();
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const target = document.getElementById(decodeURIComponent(linkHash));
      if (!target) return;

      event.preventDefault();
      scrollToElement(lenisRef.current, target);
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  return null;
}
