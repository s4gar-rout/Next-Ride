import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import gsap from "gsap";
import Loader from "../../../components/Loader";
import ThemeToggleIcon from "../../../components/ThemeToggleIcon";
import { toggleThemeWithTransition } from "../../../lib/themeTransition";
import {
  FiTruck,
  FiCalendar,
  FiClock,
  FiMap,
  FiX,
  FiLogOut,
  FiArrowLeft,
  FiMoon,
  FiSun,
  FiAlertCircle,
  FiStar,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import BrandLogo from "../../../components/BrandLogo";
import notify from "../../../lib/notify";
import AdminBottomNav from "../components/AdminBottomNav";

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
  { to: "/admin/bookings", label: "Bookings", icon: FiCalendar },
  { to: "/admin/cars", label: "Cars", icon: FiTruck },
  { to: "/admin/local-packages", label: "Local Packages", icon: FiClock },
  { to: "/admin/tour-packages", label: "Tour Packages", icon: FiMap },
  { to: "/admin/issues", label: "Issues", icon: FiAlertCircle },
  { to: "/admin/reviews", label: "Reviews", icon: FiStar },
  { to: "/admin/settings", label: "Business Phone", icon: FiPhone },
  { to: "/admin/profile", label: "Profile", icon: FiUser },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuRendered, setMenuRendered] = useState(false);
  const [dark, setDark] = useState(getInitialDark);
  const [loggingOut, setLoggingOut] = useState(false);

  const loggingOutRef = useRef(false);
  const menuButtonRef = useRef(null);
  const lineTopRef = useRef(null);
  const lineMidRef = useRef(null);
  const lineBotRef = useRef(null);
  const menuContainerRef = useRef(null);
  const backdropRef = useRef(null);
  const preLayersRef = useRef(null);
  const panelRef = useRef(null);
  const iconTlRef = useRef(null);
  const menuTlRef = useRef(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setSidebarOpen((prev) => {
      if (!prev) setMenuRendered(true);
      return !prev;
    });
  }, []);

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

  // Animated 3-line hamburger <-> X icon
  useLayoutEffect(() => {
    const top = lineTopRef.current;
    const mid = lineMidRef.current;
    const bot = lineBotRef.current;
    if (!top || !mid || !bot) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    iconTlRef.current?.kill();

    if (prefersReduced) {
      gsap.set(top, { y: sidebarOpen ? 5 : 0, rotation: sidebarOpen ? 45 : 0 });
      gsap.set(mid, { opacity: sidebarOpen ? 0 : 1, scaleX: sidebarOpen ? 0 : 1 });
      gsap.set(bot, { y: sidebarOpen ? -5 : 0, rotation: sidebarOpen ? -45 : 0 });
      return;
    }

    iconTlRef.current = gsap
      .timeline({ defaults: { duration: 0.3, ease: "power3.out" } })
      .to(top, { y: sidebarOpen ? 5 : 0, rotation: sidebarOpen ? 45 : 0 }, 0)
      .to(mid, { opacity: sidebarOpen ? 0 : 1, scaleX: sidebarOpen ? 0 : 1, duration: 0.2 }, 0)
      .to(bot, { y: sidebarOpen ? -5 : 0, rotation: sidebarOpen ? -45 : 0 }, 0);
  }, [sidebarOpen]);

  // Mobile-only GSAP StaggeredMenu open/close timeline
  useLayoutEffect(() => {
    if (!menuRendered) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const layers = preLayersRef.current
      ? Array.from(preLayersRef.current.querySelectorAll(".nex-sm-prelayer"))
      : [];

    if (!panel) return;

    const ctx = gsap.context(() => {
      menuTlRef.current?.kill();

      const items = panel.querySelectorAll(".js-admin-sm-item");
      const numbers = panel.querySelectorAll(".js-admin-sm-num");
      const footerBlocks = panel.querySelectorAll(".js-admin-sm-footer");

      if (prefersReduced) {
        if (sidebarOpen) {
          gsap.set([panel, ...layers], { xPercent: 0 });
          if (backdrop) gsap.set(backdrop, { opacity: 1, pointerEvents: "auto" });
          gsap.set(items, { yPercent: 0, rotate: 0, opacity: 1 });
          gsap.set([...numbers, ...footerBlocks], { opacity: 1, y: 0 });
        } else {
          setMenuRendered(false);
        }
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          if (!sidebarOpen) {
            setMenuRendered(false);
          }
        },
      });
      menuTlRef.current = tl;

      if (sidebarOpen) {
        gsap.set([panel, ...layers], { xPercent: 100 });
        gsap.set(items, { yPercent: 130, rotate: 4, opacity: 0 });
        gsap.set([...numbers, ...footerBlocks], { opacity: 0, y: 12 });

        if (backdrop) {
          tl.to(
            backdrop,
            { opacity: 1, duration: 0.3, ease: "power2.out", pointerEvents: "auto" },
            0
          );
        }

        layers.forEach((layer, idx) => {
          tl.to(
            layer,
            { xPercent: 0, duration: 0.44, ease: "power4.out" },
            idx * 0.06
          );
        });

        const panelStart = layers.length ? layers.length * 0.06 + 0.04 : 0;
        tl.to(
          panel,
          { xPercent: 0, duration: 0.52, ease: "power4.out" },
          panelStart
        );

        if (items.length) {
          tl.to(
            items,
            {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power4.out",
              stagger: 0.055,
              clearProps: "transform",
            },
            panelStart + 0.1
          );
        }

        if (numbers.length) {
          tl.to(
            numbers,
            {
              opacity: 1,
              y: 0,
              duration: 0.38,
              ease: "power2.out",
              stagger: 0.055,
              clearProps: "opacity,transform",
            },
            panelStart + 0.16
          );
        }

        if (footerBlocks.length) {
          tl.to(
            footerBlocks,
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power3.out",
              stagger: 0.06,
              clearProps: "opacity,transform",
            },
            panelStart + 0.26
          );
        }
      } else {
        if (items.length) {
          tl.to(
            items,
            {
              opacity: 0,
              yPercent: 40,
              duration: 0.2,
              ease: "power2.in",
              stagger: { each: 0.02, from: "end" },
            },
            0
          );
        }

        if (backdrop) {
          tl.to(
            backdrop,
            { opacity: 0, duration: 0.26, ease: "power2.in", pointerEvents: "none" },
            0.06
          );
        }

        tl.to(
          [panel, ...layers].reverse(),
          {
            xPercent: 100,
            duration: 0.32,
            ease: "power3.in",
            stagger: 0.035,
          },
          0.08
        );
      }
    }, menuContainerRef);

    return () => {
      ctx.revert();
    };
  }, [sidebarOpen, menuRendered]);

  // Auto-close mobile drawer if viewport expands to desktop (lg >= 1024px)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onResize = (e) => {
      if (e.matches) {
        setSidebarOpen(false);
        setMenuRendered(false);
      }
    };
    mq.addEventListener("change", onResize);
    return () => mq.removeEventListener("change", onResize);
  }, []);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarOpen]);

  // Close on Escape and browser back/forward
  useEffect(() => {
    const handlePopState = () => setSidebarOpen(false);
    window.addEventListener("popstate", handlePopState);

    if (!sidebarOpen) {
      return () => window.removeEventListener("popstate", handlePopState);
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    return () => {
      iconTlRef.current?.kill();
      menuTlRef.current?.kill();
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOutRef.current) return;

    loggingOutRef.current = true;
    setLoggingOut(true);
    closeMenu();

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
      <header
        className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md transition-colors duration-200 lg:hidden ${
          dark
            ? "border-white/10 bg-[#07152D]/95 text-[#F5F0E7]"
            : "border-[#082052]/10 bg-white/95 text-[#082052]"
        }`}
      >
        <Link to="/admin" className="text-left focus-visible:outline-none">
          <BrandLogo
            className={`text-xs tracking-[0.2em] ${
              dark ? "text-[#F5F0E7]" : "text-[#082052]"
            }`}
          />
          <span
            className={`block text-[9px] font-bold tracking-[0.18em] ${
              dark ? "text-[#80AFFF]" : "text-[#2868C7]"
            }`}
          >
            ADMIN CONSOLE
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className={`text-xs font-semibold transition-colors ${
              dark
                ? "text-[#F5F0E7]/80 hover:text-[#80AFFF]"
                : "text-[#082052]/75 hover:text-[#082052]"
            }`}
          >
            View Site
          </Link>
          <button
            type="button"
            onClick={() => toggleThemeWithTransition(dark, setDark)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
              dark
                ? "border-white/15 text-[#F5F0E7] hover:bg-white/10"
                : "border-[#082052]/15 text-[#082052] hover:bg-[#F8F0E5]"
            }`}
          >
            <ThemeToggleIcon dark={dark} size={16} />
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-label={sidebarOpen ? "Close admin menu" : "Open admin menu"}
            aria-expanded={sidebarOpen}
            aria-controls="admin-mobile-navigation"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
              dark
                ? "border-white/15 bg-white/5 text-[#F5F0E7] hover:bg-white/10"
                : "border-[#082052]/15 bg-[#F8F0E5]/55 text-[#082052] hover:bg-[#F8F0E5]"
            }`}
          >
            <span className="relative block h-3 w-4" aria-hidden="true">
              <span ref={lineTopRef} className="nex-ham-line top-0" />
              <span ref={lineMidRef} className="nex-ham-line top-[5px]" />
              <span ref={lineBotRef} className="nex-ham-line top-[10px]" />
            </span>
          </button>
        </div>
      </header>

      <div className="flex min-h-dvh">
        {/* Desktop Sidebar (preserved for lg+) */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#082052] text-white lg:sticky lg:top-0 lg:flex lg:h-dvh">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
            <div>
              <BrandLogo className="text-sm tracking-[0.22em] text-[#F8F0E5]" />
              <p className="mt-1 text-[11px] font-medium tracking-wider text-white/60">
                ADMIN CONSOLE
              </p>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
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
        <main className="flex-1 overflow-x-hidden p-4 pb-24 sm:p-6 sm:pb-24 md:pb-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ dark, setDark }} />
          </div>
        </main>
      </div>

      {/* Mobile-only Admin Bottom Navigation */}
      <AdminBottomNav dark={dark} onNavigate={closeMenu} />

      {/* Mobile-only GSAP StaggeredMenu Drawer (portaled to body) */}
      {menuRendered &&
        createPortal(
          <div ref={menuContainerRef} className="lg:hidden">
            <div
              ref={backdropRef}
              onClick={closeMenu}
              className="nex-sm-backdrop"
              aria-hidden="true"
            />

            <div ref={preLayersRef} className="nex-sm-prelayers" aria-hidden="true">
              <div
                className={`nex-sm-prelayer ${
                  dark ? "bg-[#142E5A]" : "bg-white"
                }`}
              />
              <div
                className={`nex-sm-prelayer ${
                  dark ? "bg-[#10264B]" : "bg-[#EFE7DA]"
                }`}
              />
            </div>

            <aside
              id="admin-mobile-navigation"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Admin mobile navigation"
              className="nex-sm-panel flex flex-col p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7"
            >
              {/* Drawer Header */}
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  dark ? "border-white/10" : "border-[#082052]/12"
                }`}
              >
                <div>
                  <BrandLogo
                    className={`text-base tracking-[0.28em] ${
                      dark ? "text-[#F5F0E7]" : "text-[#082052]"
                    }`}
                    accentClassName={dark ? "text-[#7AAEFF]" : "text-[#80AFFF]"}
                  />
                  <p
                    className={`mt-1 text-[10px] font-bold tracking-[0.2em] ${
                      dark ? "text-[#80AFFF]" : "text-[#2868C7]"
                    }`}
                  >
                    ADMIN CONSOLE
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    menuButtonRef.current?.focus();
                  }}
                  aria-label="Close admin menu"
                  className={`group flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100 ${
                    dark
                      ? "border-white/20 text-[#F5F0E7] hover:border-[#7AAEFF] hover:text-[#7AAEFF] focus-visible:outline-[#7AAEFF]"
                      : "border-[#082052]/15 bg-white text-[#082052] hover:border-[#082052]/35 focus-visible:outline-[#082052]"
                  }`}
                >
                  <FiX
                    size={18}
                    className="transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                  />
                </button>
              </div>

              {/* Staggered Admin Navigation Links */}
              <nav aria-label="Admin mobile menu" className="py-5">
                <ul className="space-y-2">
                  {navItems.map(({ to, label, icon: Icon, end }, index) => {
                    const number = String(index + 1).padStart(2, "0");
                    return (
                      <li key={to} className="nex-sm-item-wrap">
                        <NavLink
                          to={to}
                          end={end}
                          onClick={closeMenu}
                          className={({ isActive }) =>
                            `flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                              isActive
                                ? dark
                                  ? "bg-[#80AFFF]/16 text-[#80AFFF] focus-visible:outline-[#7AAEFF]"
                                  : "bg-[#80AFFF]/25 text-[#082052] focus-visible:outline-[#082052]"
                                : dark
                                  ? "text-[#F5F0E7] hover:bg-white/[0.06] hover:text-[#80AFFF] focus-visible:outline-[#7AAEFF]"
                                  : "text-[#082052] hover:bg-[#082052]/[0.05] hover:text-[#2868C7] focus-visible:outline-[#082052]"
                            }`
                          }
                        >
                          <span
                            className={`js-admin-sm-num text-[11px] font-bold tracking-[0.16em] ${
                              dark ? "text-[#7AAEFF]" : "text-[#2868C7]"
                            }`}
                          >
                            {number}
                          </span>
                          <span className="js-admin-sm-item inline-flex items-center gap-3 text-lg font-extrabold tracking-[-0.02em]">
                            <Icon size={18} className="shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                          </span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Drawer Footer */}
              <div
                className={`mt-auto space-y-3 border-t pt-4 ${
                  dark ? "border-white/10" : "border-[#082052]/12"
                }`}
              >
                <div className="js-admin-sm-footer py-1">
                  <p
                    className={`truncate text-sm font-bold ${
                      dark ? "text-[#F5F0E7]" : "text-[#082052]"
                    }`}
                  >
                    {user?.name || "Admin"}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      dark ? "text-white/60" : "text-[#52627A]"
                    }`}
                  >
                    {user?.email || "admin@nextride.in"}
                  </p>
                </div>

                <div className="js-admin-sm-footer grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleThemeWithTransition(dark, setDark)}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      dark
                        ? "border-white/15 text-[#F5F0E7] hover:bg-white/10"
                        : "border-[#082052]/15 bg-white text-[#082052] hover:bg-[#082052]/5"
                    }`}
                  >
                    {dark ? <FiSun size={14} /> : <FiMoon size={14} />}
                    {dark ? "Light" : "Dark"}
                  </button>

                  <Link
                    to="/"
                    onClick={closeMenu}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      dark
                        ? "border-white/15 text-[#F5F0E7] hover:bg-white/10"
                        : "border-[#082052]/15 bg-white text-[#082052] hover:bg-[#082052]/5"
                    }`}
                  >
                    <FiArrowLeft size={14} />
                    View Site
                  </Link>
                </div>

                <div className="js-admin-sm-footer">
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      dark
                        ? "bg-[#F8F0E5] text-[#082052] hover:bg-white"
                        : "bg-[#082052] text-[#F8F0E5] hover:bg-[#164DA0]"
                    }`}
                  >
                    {loggingOut ? (
                      <Loader size="small" label="" />
                    ) : (
                      <FiLogOut size={14} />
                    )}
                    <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
}
