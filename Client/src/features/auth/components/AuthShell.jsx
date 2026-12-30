import { useLayoutEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiX } from "react-icons/fi";
import BrandLogo from "../../../components/BrandLogo";

const THEME_STORAGE_KEY = "nextrides-theme";

export default function AuthShell({ children }) {
  const navigate = useNavigate();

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
    <main className="flex min-h-dvh items-center justify-center bg-transparent px-4 py-6 font-sans text-[var(--nex-text)] transition-colors duration-200 sm:px-6 sm:py-8">
      <div className="w-full max-w-[440px]">
        <div className="mb-5 flex justify-center">
          <Link
            to="/"
            aria-label="NEXTRIDES home"
            className="inline-block transition-opacity hover:opacity-85"
          >
            <BrandLogo className="text-lg tracking-[0.24em] text-[var(--nex-text)] sm:text-xl" />
          </Link>
        </div>

        <section className="relative rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-[var(--nex-shadow)] sm:p-6">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close authentication"
            className="group absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[var(--nex-text-muted)] transition-all duration-200 hover:scale-105 hover:border-[var(--nex-focus-ring)] hover:text-[var(--nex-text)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] motion-reduce:transition-none motion-reduce:hover:scale-100 dark:border-white/15 dark:bg-white/5 dark:text-white/75 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <FiX
              size={18}
              className="transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            />
          </button>

          {children}
        </section>

        <p className="mt-4 text-center text-xs text-[var(--nex-text-muted)]">
          © {new Date().getFullYear()} NEXTRIDES. All rights reserved.
        </p>
      </div>
    </main>
  );
}
