import gsap from "gsap";
import { flushSync } from "react-dom";

const THEME_STORAGE_KEY = "nextrides-theme";
const TRANSITION_DURATION_SEC = 0.65;

let activeTransition = null;
let activeTween = null;

function applyThemeToDocument(nextDark) {
  const theme = nextDark ? "dark" : "light";
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
  document.documentElement.classList.toggle("dark", nextDark);
  document.documentElement.setAttribute("data-theme", theme);
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function cleanupTransitionState() {
  if (activeTween) {
    activeTween.kill();
    activeTween = null;
  }
  const root = document.documentElement;
  root.classList.remove("nex-theme-transitioning");
  root.style.removeProperty("--nex-vt-radius");
  root.style.removeProperty("--nex-vt-x");
  root.style.removeProperty("--nex-vt-y");
}

/**
 * Triggers a smooth GSAP-eased circular theme reveal originating from the
 * top-right corner of the viewport using the View Transitions API so both
 * old and new live UI remain visible without blanking the screen.
 */
export function toggleThemeWithTransition(currentDark, setDark) {
  if (typeof setDark !== "function") return;

  const nextDark = !currentDark;

  if (activeTransition) {
    activeTransition.skipTransition?.();
    activeTransition = null;
  }
  cleanupTransitionState();

  if (
    prefersReducedMotion() ||
    typeof document.startViewTransition !== "function"
  ) {
    applyThemeToDocument(nextDark);
    setDark(nextDark);
    return;
  }

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const endRadius = Math.ceil(Math.hypot(vw, vh));

  const root = document.documentElement;
  root.classList.add("nex-theme-transitioning");
  root.style.setProperty("--nex-vt-x", "100%");
  root.style.setProperty("--nex-vt-y", "0%");
  root.style.setProperty("--nex-vt-radius", "0px");

  const transition = document.startViewTransition(() => {
    applyThemeToDocument(nextDark);
    flushSync(() => {
      setDark(nextDark);
    });
  });

  activeTransition = transition;

  transition.ready
    .then(() => {
      if (activeTransition !== transition) return;
      activeTween = gsap.fromTo(
        root,
        { "--nex-vt-radius": "0px" },
        {
          "--nex-vt-radius": `${endRadius}px`,
          duration: TRANSITION_DURATION_SEC,
          ease: "power3.inOut",
        }
      );
    })
    .catch(() => {
      // Ignore AbortError when skipped by rapid clicks
    });

  transition.finished
    .catch(() => {
      // Ignore AbortError when skipped by rapid clicks
    })
    .finally(() => {
      if (activeTransition === transition) {
        activeTransition = null;
        cleanupTransitionState();
      }
    });
}
