import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiUser,
  FiCalendar,
  FiLogOut,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";

const links = [
  { name: "Home", href: "/#home" },
  { name: "Our Fleet", href: "/#fleet" },
  { name: "Destinations", href: "/#destinations" },
  { name: "Packages", href: "/#packages" },
  { name: "About", href: "/#about" },
];

const authButtonClass =
  "inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[#F8F0E5] bg-[#F8F0E5] px-4 text-xs font-bold tracking-wide text-[#082052] transition-colors hover:border-white hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]";

function ProfileMenu({
  user,
  mobile = false,
  loggingOut = false,
  onNavigate,
  onLogout,
}) {
  return (
    <div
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

      <Link
        to="/profile"
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
      >
        <FiUser size={16} className="shrink-0 text-[#80AFFF]" />
        My Profile
      </Link>

      <Link
        to="/my-bookings"
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
      >
        <FiCalendar size={16} className="shrink-0 text-[#80AFFF]" />
        My Bookings
      </Link>

      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 disabled:opacity-50"
      >
        <FiLogOut size={16} className="shrink-0" />
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
}

export default function Navbar({ dark = true, setDark }) {
  const { user, isAuthenticated, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();

  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const profileRef = useRef(null);
  const profileButtonRef = useRef(null);
  const lastScrollY = useRef(0);

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const toggleTheme = () => {
    setDark?.((previous) => !previous);
  };

  const handleLogout = async () => {
    closeMenus();
    setLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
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
              className="whitespace-nowrap text-[13px] font-semibold text-white/85 transition-colors hover:text-[#80AFFF]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
          >
            {dark ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {isAuthenticated ? (
            <div ref={profileRef} className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
              >
                <FiUser size={18} />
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
            <Link
              to="/login"
              onClick={closeMenus}
              className={authButtonClass}
            >
              Sign In / Sign Up
            </Link>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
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
      <div
        id="mobile-navigation"
        ref={menuRef}
        aria-hidden={!menuOpen}
        className={`mx-auto mt-2 max-w-[1450px] overflow-y-auto rounded-2xl border border-white/15 bg-[#082052] text-white shadow-2xl shadow-black/30 transition-all duration-200 lg:hidden ${
          menuOpen
            ? "visible max-h-[calc(100dvh-90px)] translate-y-0 p-4 opacity-100"
            : "invisible pointer-events-none max-h-0 -translate-y-2 p-0 opacity-0"
        }`}
      >
        <div className="space-y-1">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={closeMenus}
              className="flex min-h-11 items-center rounded-xl px-3 py-2.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="my-3 border-t border-white/15" />

        {isAuthenticated ? (
          <div>
            <div className="mb-2 rounded-xl border border-white/12 bg-[#06132F]/60 px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || "NEXTRIDE User"}
              </p>
              {user?.email && (
                <p className="mt-0.5 truncate text-xs text-white/60">
                  {user.email}
                </p>
              )}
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
          <Link
            to="/login"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenus}
            className={`${authButtonClass} h-11 w-full`}
          >
            Sign In / Sign Up
          </Link>
        )}
      </div>
    </header>
  );
}
