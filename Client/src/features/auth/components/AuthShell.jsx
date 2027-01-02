import { useLayoutEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiX } from "react-icons/fi";
import BrandLogo from "../../../components/BrandLogo";
import MobileBottomNav from "../../../components/MobileBottomNav";

const THEME_STORAGE_KEY = "nextrides-theme";

const readStoredDark = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
};

export default function AuthShell({ children }) {
  const navigate = useNavigate();
  const [dark] = useState(readStoredDark);

  // Ensure standalone auth routes read the active website theme on direct load
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        const isDark = saved === "dark";
        document.documentElement.classList.toggle("dark", isDark);
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleClose = () => {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-transparent px-4 pb-24 pt-6 font-sans text-[var(--nex-text)] transition-colors duration-200 sm:px-6 sm:py-8 md:pb-8">
      <div className="w-full max-w-[440px]">
        {/* Top bar with centered brand logo and elevated right-aligned close button */}
        <div className="relative mb-5 flex items-center justify-center">
          <Link
            to="/"
            aria-label="NEXTRIDES home"
            className="inline-block transition-opacity hover:opacity-85"
          >
            <BrandLogo className="text-lg tracking-[0.24em] text-[var(--nex-text)] sm:text-xl" />
          </Link>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close authentication"
            className="group absolute right-0 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text-muted)] shadow-xs transition-all duration-200 hover:scale-105 hover:border-[var(--nex-focus-ring)] hover:text-[var(--nex-text)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] motion-reduce:transition-none motion-reduce:hover:scale-100 dark:border-white/15 dark:bg-white/5 dark:text-white/75 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <FiX
              size={18}
              className="transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            />
          </button>
        </div>

        <section className="relative rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-[var(--nex-shadow)] sm:p-6">
          {children}
        </section>

        <p className="mt-4 text-center text-xs text-[var(--nex-text-muted)]">
          © {new Date().getFullYear()} NEXTRIDES. All rights reserved.
        </p>
      </div>

      <MobileBottomNav dark={dark} />
    </main>
  );
}
