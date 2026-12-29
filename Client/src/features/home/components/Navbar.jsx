import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Loader from "../../../components/Loader";
import { toggleThemeWithTransition } from "../../../lib/themeTransition";
import {
  FiCalendar,
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiPhone,
  FiSun,
  FiUser,
  FiX,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";
import useBusinessPhone from "../../../hooks/useBusinessPhone";
import notify from "../../../lib/notify";
import AuthModal from "../../auth/components/AuthModal";

const links = [
  { name: "Home", href: "/#home" },
  { name: "Our Fleet", href: "/#fleet" },
  { name: "Destinations", href: "/#destinations" },
  { name: "Packages", href: "/#packages" },
  { name: "About", href: "/#about" },
];

const authButtonClass =
  "inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[#F8F0E5] bg-[#F8F0E5] px-4 text-xs font-bold tracking-wide text-[#082052] transition-colors hover:border-white hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]";

function getUserInitial(user) {
  const source = (user?.name || user?.email || "U").trim();
  return source.charAt(0).toUpperCase();
}

function getFirstName(user) {
  const fullName = (user?.name || "").trim();
  if (!fullName) return "Account";
  return fullName.split(/\s+/)[0];
}

function ProfileMenu({
  user,
  mobile = false,
  loggingOut = false,
  onNavigate,
  onLogout,
}) {
  return (
    <div
      role={mobile ? undefined : "menu"}
      className={
        mobile
          ? "space-y-1"
          : "absolute right-0 top-full z-50 mt-3 w-56 rounded-xl border border-white/15 bg-[#082052] p-2 shadow-2xl shadow-black/30"
      }
    >
      {!mobile && (
        <div className="border-b border-white/15 px-3 py-3">
          <p className="truncate text-sm font-semibold text-white">
            {user?.name || "NEXTRIDE User"}
          </p>
          {user?.email && (
            <p className="mt-0.5 truncate text-xs text-white/60">
              {user.email}
            </p>
          )}
        </div>
      )}

      {user?.role === "admin" && (
        <Link
          to="/admin"
          role={mobile ? undefined : "menuitem"}
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#F8F0E5] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF]"
        >
          <FiGrid size={16} className="shrink-0 text-[#80AFFF]" />
          Admin Dashboard
        </Link>
      )}

      <Link
        to="/profile"
        role={mobile ? undefined : "menuitem"}
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF]"
      >
        <FiUser size={16} className="shrink-0 text-[#80AFFF]" />
        My Profile
      </Link>

      <Link
        to="/my-bookings"
        role={mobile ? undefined : "menuitem"}
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF]"
      >
        <FiCalendar size={16} className="shrink-0 text-[#80AFFF]" />
        My Bookings
      </Link>

      <button
        type="button"
        role={mobile ? undefined : "menuitem"}
        onClick={onLogout}
        disabled={loggingOut}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loggingOut ? (
          <Loader size="small" label="" />
        ) : (
          <FiLogOut size={16} className="shrink-0" />
        )}
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
}

export default function Navbar({ dark = true, setDark }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { telHref } = useBusinessPhone();
  const prefersReduced = useReducedMotion();

  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const profileRef = useRef(null);
  const profileButtonRef = useRef(null);
  const lastScrollY = useRef(0);
  const loggingOutRef = useRef(false);

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const toggleTheme = () => {
    toggleThemeWithTransition(dark, setDark);
  };

  const handleLogout = async () => {
    if (loggingOutRef.current) return;

    loggingOutRef.current = true;
    setLoggingOut(true);
    closeMenus();

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      notify.error(
        error?.message || "Unable to log out right now. Please try again."
      );
    } finally {
      loggingOutRef.current = false;
      setLoggingOut(false);
    }
  };

  const { pathname, hash } = useLocation();

  const isLinkActive = (href) => {
    if (href === "/#home") {
      return pathname === "/" && (!hash || hash === "#home");
    }
    if (href === "/#fleet") {
      return (pathname === "/" && hash === "#fleet") || pathname.startsWith("/cars");
    }
    if (href === "/#destinations") {
      return (
        (pathname === "/" && hash === "#destinations") ||
        pathname.startsWith("/destinations")
      );
    }
    if (href === "/#packages") {
      return (
        (pathname === "/" && hash === "#packages") ||
        pathname.startsWith("/packages")
      );
    }
    if (href === "/#about") {
      return (pathname === "/" && hash === "#about") || pathname === "/about";
    }
    return false;
  };

  // Sticky background & hide-on-scroll-down / show-on-scroll-up.
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY.current;

      setScrolled(currentScrollY > 24);

      if (menuOpen || profileOpen) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (currentScrollY <= 30) {
        setVisible(true);
      } else if (difference > 6 && currentScrollY > 110) {
        setVisible(false);
      } else if (difference < -6) {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = window.scrollY;
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen, profileOpen]);

  // Close menus on browser history navigation.
  useEffect(() => {
    const handlePopState = () => {
      setMenuOpen(false);
      setProfileOpen(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Lock background scroll while mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  // Close menus on outside click or Escape.
  useEffect(() => {
    if (!menuOpen && !profileOpen) return;

    const handlePointerDown = (event) => {
      if (
        menuOpen &&
        !menuRef.current?.contains(event.target) &&
        !menuButtonRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }

      if (profileOpen && !profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;

      if (menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      } else if (profileOpen) {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, profileOpen]);

  // Smooth scroll to homepage section anchors.
  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));

    const timeoutId = window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname, location.hash]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-300 ease-out sm:px-4 sm:pt-4 md:px-6 xl:px-8 ${
        visible || menuOpen || profileOpen
          ? "translate-y-0"
          : "-translate-y-[120%]"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`mx-auto flex max-w-[1450px] items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-white transition-colors duration-300 sm:px-5 lg:px-7 lg:py-3.5 ${
          scrolled || menuOpen || profileOpen
            ? "border-white/20 bg-[#082052] shadow-xl shadow-black/20"
            : "border-white/15 bg-[#082052]/95 shadow-lg shadow-black/15"
        }`}
      >
        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenus}
          className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-[-0.05em] text-[#F8F0E5] sm:text-2xl"
          aria-label="NEXTRIDE home"
        >
          NEXTRIDE<span className="text-[#80AFFF]">.</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              onClick={closeMenus}
              aria-current={isLinkActive(link.href) ? "page" : undefined}
              className="nav-link fx-17 whitespace-nowrap text-[13px] font-semibold text-white/90 focus-visible:outline-none"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {telHref && (
            <a
              href={telHref}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#C7A979]/45 bg-[#C7A979]/15 px-3.5 py-2 text-xs font-bold tracking-wider text-[#F8F0E5] transition-colors hover:bg-[#C7A979]/25"
            >
              <FiPhone size={14} className="shrink-0 text-[#C7A979]" />
              Call Now
            </a>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
          >
            {dark ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {loading ? (
            <div
              aria-hidden="true"
              className="h-10 w-[132px] animate-pulse rounded-lg border border-white/15 bg-white/10"
            />
          ) : isAuthenticated ? (
            <div ref={profileRef} className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-label="Open account menu"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 pl-2 pr-3 text-xs font-semibold text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F0E5] text-[11px] font-bold text-[#082052]">
                  {getUserInitial(user)}
                </span>
                <span className="max-w-[96px] truncate">
                  {getFirstName(user)}
                </span>
                <FiChevronDown
                  size={14}
                  className={`shrink-0 text-white/70 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <ProfileMenu
                  user={user}
                  loggingOut={loggingOut}
                  onNavigate={closeMenus}
                  onLogout={handleLogout}
                />
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                closeMenus();
                setAuthModalMode("login");
              }}
              className={authButtonClass}
            >
              Sign In / Sign Up
            </button>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {!loading && !isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                closeMenus();
                setAuthModalMode("login");
              }}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#F8F0E5] px-3 text-xs font-bold text-[#082052] transition-colors hover:bg-white"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 text-[#F8F0E5] transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
          >
            {dark ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 text-[#F8F0E5] transition-colors hover:bg-white/10"
          >
            {menuOpen ? <FiX size={19} /> : <FiMenu size={19} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            ref={menuRef}
            initial={prefersReduced ? false : { opacity: 0, y: -10 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    y: -8,
                    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-h-[calc(100dvh-90px)] max-w-[1450px] overflow-y-auto rounded-2xl border border-white/15 bg-[#082052]/95 p-4 text-white shadow-2xl shadow-black/30 backdrop-blur-md lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {links.map((link, index) => {
                const active = isLinkActive(link.href);
                return (
                  <motion.div
                    key={link.name}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : {
                            duration: 0.24,
                            delay: 0.04 + index * 0.04,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  >
                    <Link
                      to={link.href}
                      onClick={closeMenus}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 w-full items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
                        active
                          ? "bg-white/10 text-white"
                          : "text-white/90 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <span
                        aria-current={active ? "page" : undefined}
                        className="nav-link fx-17"
                      >
                        {link.name}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : {
                      duration: 0.24,
                      delay: 0.04 + links.length * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              <div className="my-3 border-t border-white/15" />

              {loading ? (
                <div
                  aria-hidden="true"
                  className="h-11 w-full animate-pulse rounded-lg border border-white/15 bg-white/10"
                />
              ) : isAuthenticated ? (
                <div>
                  <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/12 bg-[#06132F]/60 px-3 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8F0E5] text-xs font-bold text-[#082052]">
                      {getUserInitial(user)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user?.name || "NEXTRIDE User"}
                      </p>
                      {user?.email && (
                        <p className="truncate text-xs text-white/60">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <ProfileMenu
                    user={user}
                    mobile
                    loggingOut={loggingOut}
                    onNavigate={closeMenus}
                    onLogout={handleLogout}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    setAuthModalMode("login");
                  }}
                  className={`${authButtonClass} w-full`}
                >
                  Sign In / Sign Up
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal
        isOpen={Boolean(authModalMode)}
        initialMode={authModalMode || "login"}
        onClose={() => setAuthModalMode(null)}
      />
    </header>
  );
}
