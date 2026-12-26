
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiArrowUpRight,
  FiUser,
  FiCalendar,
  FiLogIn,
  FiHome,
  FiTruck,
  FiMapPin,
  FiPackage,
  FiInfo,
} from "react-icons/fi";

const links = [
  { name: "Home", href: "/#home", icon: FiHome },
{ name: "Our Fleet", href: "/#fleet", icon: FiTruck },
  { name: "Destinations", href: "/#destinations", icon: FiMapPin },
  { name: "Packages", href: "/#packages", icon: FiPackage },
  { name: "About", href: "/#about", icon: FiInfo },
];

const accountLinks = [
  { name: "My Profile", href: "/profile", icon: FiUser },
  { name: "My Bookings", href: "/my-bookings", icon: FiCalendar },
  { name: "Login / Register", href: "/login", icon: FiLogIn },
];

export default function Navbar({ dark = true, setDark }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);

  const location = useLocation();

  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const lastScrollY = useRef(0);

  const closeMenu = () => setMenuOpen(false);

  const toggleTheme = () => {
    setDark?.((previous) => !previous);
  };

  // Hide on scroll down and show on scroll up.
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY.current;

      if (menuOpen) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (currentScrollY <= 30) {
        setVisible(true);
      } else if (difference > 5 && currentScrollY > 100) {
        setVisible(false);
      } else if (difference < -5) {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = window.scrollY;

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  // Close menu after navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Lock background scrolling while menu is open.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  // Close menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event) => {
      const insideMenu = menuRef.current?.contains(event.target);
      const insideButton = menuButtonRef.current?.contains(event.target);

      if (!insideMenu && !insideButton) {
        closeMenu();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Handle homepage anchor navigation.
  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));

    const timeoutId = window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname, location.hash]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-300 ease-out sm:px-4 sm:pt-4 md:px-8 md:pt-5 ${
        visible || menuOpen
          ? "translate-y-0"
          : "-translate-y-[120%]"
      }`}
    >
      <nav className="mx-auto flex max-w-[1450px] items-center justify-between rounded-2xl border border-white/15 bg-[#082052]/90 px-4 py-3.5 text-white shadow-xl shadow-black/10 backdrop-blur-2xl sm:px-5 md:px-7 md:py-4">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 text-xl font-extrabold tracking-[-1.5px] sm:text-2xl"
          aria-label="NEXTRIDE home"
        >
          NEXTRIDE<span className="text-[#70A8FF]">.</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-5 lg:flex xl:gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-[13px] font-semibold text-white/85 transition-colors hover:text-[#80AFFF]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-4 lg:flex xl:gap-5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 transition hover:bg-white/15"
          >
            {dark ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          <Link
            to="/login"
            className="text-sm font-semibold transition hover:text-[#80AFFF]"
          >
            Login
          </Link>

          <Link
            to="/#booking"
            className="flex min-h-11 items-center gap-2 rounded-lg bg-[#F8F0E5] px-4 py-3 text-xs font-bold text-[#082052] transition hover:bg-[#80AFFF] xl:px-5"
          >
            BOOK A RIDE <FiArrowUpRight size={15} />
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 transition hover:bg-white/15"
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
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 transition hover:bg-white/15"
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
        className={`mx-auto mt-2 max-w-[1450px] overflow-y-auto rounded-2xl border border-white/15 bg-[#071A3D]/[0.98] text-white shadow-2xl shadow-black/30 backdrop-blur-2xl transition-all duration-300 lg:hidden ${
          menuOpen
            ? "visible max-h-[calc(100dvh-90px)] translate-y-0 p-5 opacity-100"
            : "invisible pointer-events-none max-h-0 -translate-y-2 p-0 opacity-0"
        }`}
      >
        {/* Navigation links */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-blue-300/60">
            EXPLORE
          </p>

          {links.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                to={link.href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
                className="flex min-h-12 items-center gap-4 rounded-xl px-3 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/5 hover:text-[#80AFFF]"
              >
                <Icon size={18} className="text-[#80AFFF]" />
                {link.name}
              </Link>
            );
          })}
        </div>

        <div className="my-4 border-t border-white/10" />

        {/* Account links */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-blue-300/60">
            YOUR ACCOUNT
          </p>

          {accountLinks.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                to={link.href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
                className="flex min-h-12 items-center gap-4 rounded-xl px-3 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/5 hover:text-[#80AFFF]"
              >
                <Icon size={18} className="text-[#80AFFF]" />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Booking CTA */}
        <Link
          to="/#booking"
          tabIndex={menuOpen ? 0 : -1}
          onClick={closeMenu}
          className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F8F0E5] px-5 py-3 text-xs font-bold text-[#082052] transition hover:bg-[#80AFFF]"
        >
          BOOK A RIDE <FiArrowUpRight size={16} />
        </Link>
      </div>
    </header>
  );
}
