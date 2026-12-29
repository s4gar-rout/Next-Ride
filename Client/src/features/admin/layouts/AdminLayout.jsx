import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Loader from "../../../components/Loader";
import { toggleThemeWithTransition } from "../../../lib/themeTransition";
import {
  FiGrid,
  FiTruck,
  FiCalendar,
  FiClock,
  FiMap,
  FiMenu,
  FiX,
  FiLogOut,
  FiArrowLeft,
  FiMoon,
  FiSun,
  FiAlertCircle,
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import notify from "../../../lib/notify";

const THEME_STORAGE_KEY = "nextrides-theme";

const getInitialDark = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light") return false;
    if (saved === "dark") return true;
  } catch {
    // Ignore storage access errors
  }
  return false;
};

const navItems = [
  { to: "/admin", label: "Overview", icon: FiGrid, end: true },
  { to: "/admin/cars", label: "Cars", icon: FiTruck },
  { to: "/admin/bookings", label: "Bookings", icon: FiCalendar },
  { to: "/admin/local-packages", label: "Local Packages", icon: FiClock },
  { to: "/admin/tour-packages", label: "Tour Packages", icon: FiMap },
  { to: "/admin/issues", label: "Issues", icon: FiAlertCircle },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(getInitialDark);
  const [loggingOut, setLoggingOut] = useState(false);
  const loggingOutRef = useRef(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  const handleLogout = async () => {
    if (loggingOutRef.current) return;

    loggingOutRef.current = true;
    setLoggingOut(true);
    setSidebarOpen(false);

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      notify.error(
        error?.message || "Unable to sign out right now. Please try again."
      );
    } finally {
      loggingOutRef.current = false;
      setLoggingOut(false);
    }
  };

  return (
    <div
      data-theme={dark ? "dark" : "light"}
      className="admin-shell min-h-dvh bg-[var(--nex-bg)] text-[var(--nex-text)] transition-colors duration-200"
    >
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#082052]/10 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-[#082052]/15 p-2 text-[#082052] hover:bg-[#F8F0E5]"
            aria-label="Open admin menu"
          >
            <FiMenu size={20} />
          </button>
          <span className="text-sm font-extrabold tracking-[0.14em] text-[#082052]">
            NEXTRIDE ADMIN
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleThemeWithTransition(dark, setDark)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#082052]/15 text-[#082052] transition-colors hover:bg-[#F8F0E5]"
          >
            {dark ? <FiSun size={16} /> : <FiMoon size={16} />}
          </button>
          <Link
            to="/"
            className="text-xs font-semibold text-[#082052]/70 hover:text-[#082052]"
          >
            View Site
          </Link>
        </div>
      </header>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#082052]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-h-dvh">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-[#082052] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
            <div>
              <p className="text-base font-extrabold tracking-[0.16em] text-[#F8F0E5]">
                NEXTRIDE
              </p>
              <p className="text-[11px] font-medium tracking-wider text-white/60">
                ADMIN CONSOLE
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
              aria-label="Close admin menu"
            >
              <FiX size={18} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#F8F0E5] text-[#082052]"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
              <p className="truncate text-xs font-bold text-[#F8F0E5]">
                {user?.name || "Admin"}
              </p>
              <p className="truncate text-[11px] text-white/60">
                {user?.email || "admin@nextride.in"}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => toggleThemeWithTransition(dark, setDark)}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/90 transition-colors hover:bg-white/10"
              >
                {dark ? <FiSun size={14} /> : <FiMoon size={14} />}
                {dark ? "Light Theme" : "Dark Theme"}
              </button>
              <Link
                to="/"
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10"
              >
                <FiArrowLeft size={14} />
                Back to Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#F8F0E5] px-3 py-2 text-xs font-bold text-[#082052] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader size="small" label="" />
                ) : (
                  <FiLogOut size={14} />
                )}
                {loggingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ dark, setDark }} />
          </div>
        </main>
      </div>
    </div>
  );
}
