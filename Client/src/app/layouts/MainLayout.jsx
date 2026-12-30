import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { IS_LAUNCH_MODE } from "../../config/launchConfig";
import CinematicIntro from "../../components/CinematicIntro";
import { hasCompletedIntro } from "../../lib/introStorage";
import Navbar from "../../features/home/components/Navbar";
import ReviewPromptManager from "../../features/reviews/components/ReviewPromptManager";

const THEME_STORAGE_KEY = "nextrides-theme";

const getInitialDark = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light") return false;
    if (saved === "dark") return true;
  } catch {
    // Ignore storage access errors
  }
  return true;
};

const shouldPlayInitialIntro = (pathname) => {
  if (IS_LAUNCH_MODE || pathname !== "/") return false;
  if (hasCompletedIntro()) return false;
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }
  return true;
};

export default function MainLayout() {
  const { pathname } = useLocation();
  const [dark, setDark] = useState(getInitialDark);
  const [showIntro, setShowIntro] = useState(() =>
    shouldPlayInitialIntro(pathname)
  );
  const [revealReady, setRevealReady] = useState(() => !showIntro);

  useEffect(() => {
    const theme = dark ? "dark" : "light";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", theme);
  }, [dark]);

  const handleRevealStart = useCallback(() => {
    setRevealReady(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setRevealReady(true);
    setShowIntro(false);
  }, []);

  return (
    <div className="min-h-screen pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
      {showIntro && (
        <CinematicIntro
          dark={dark}
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}
      <Navbar dark={dark} setDark={setDark} revealReady={revealReady} />
      <Outlet context={{ dark, setDark, revealReady }} />
      <ReviewPromptManager />
    </div>
  );
}
