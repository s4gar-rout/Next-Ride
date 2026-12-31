import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import BrandLogo from "../../../components/BrandLogo";
import Loader from "../../../components/Loader";
import ThemeToggleIcon from "../../../components/ThemeToggleIcon";
import UserAvatar from "../../../components/UserAvatar";
import { toggleThemeWithTransition } from "../../../lib/themeTransition";
import {
  FiArrowUpRight,
  FiCalendar,
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiUser,
  FiX,
} from "react-icons/fi";
import {
  LuCalendarCheck,
  LuCarFront,
  LuHouse,
  LuPackage,
  LuUserRound,
} from "react-icons/lu";

import useAuth from "../../../hooks/useAuth";
import notify from "../../../lib/notify";
import AuthModal from "../../auth/components/AuthModal";
import AdminBottomNav from "../../admin/components/AdminBottomNav";

const links = [
  { name: "Home", href: "/" },
  { name: "Our Fleet", href: "/#fleet" },
  { name: "Destinations", href: "/#destinations" },
  { name: "Packages", href: "/#packages" },
  { name: "About", href: "/#about" },
];

const authButtonClass =
  "group inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#082052]/12 bg-[#F5F0E7] px-4 text-xs font-bold tracking-[0.02em] text-[#082052] transition-all duration-200 hover:scale-[1.02] hover:bg-[#EFE7DA] active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]";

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
          className={`flex items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#F8F0E5] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
            mobile ? "min-h-10 py-2" : "min-h-11 py-2.5"
          }`}
        >
          <FiGrid size={16} className="shrink-0 text-[#80AFFF]" />
          Admin Dashboard
        </Link>
      )}

      <Link
        to="/profile"
        role={mobile ? undefined : "menuitem"}
        onClick={onNavigate}
        className={`flex items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
          mobile ? "min-h-10 py-2" : "min-h-11 py-2.5"
        }`}
      >
        <FiUser size={16} className="shrink-0 text-[#80AFFF]" />
        My Profile
      </Link>

      <Link
        to="/my-bookings"
        role={mobile ? undefined : "menuitem"}
        onClick={onNavigate}
        className={`flex items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] ${
          mobile ? "min-h-10 py-2" : "min-h-11 py-2.5"
        }`}
      >
        <FiCalendar size={16} className="shrink-0 text-[#80AFFF]" />
        My Bookings
      </Link>

      <button
        type="button"
        role={mobile ? undefined : "menuitem"}
        onClick={onLogout}
        disabled={loggingOut}
        className={`flex w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-50 ${
          mobile ? "min-h-10 py-2" : "min-h-11 py-2.5"
        }`}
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

export default function Navbar({ dark = true, setDark, revealReady = true }) {
  const { user, loading, isAuthenticated, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuRendered, setMenuRendered] = useState(false);
  const [visible, setVisible] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const headerRef = useRef(null);
  const menuContainerRef = useRef(null);
  const backdropRef = useRef(null);
  const preLayersRef = useRef(null);
  const panelRef = useRef(null);
  const menuButtonRef = useRef(null);
  const lineTopRef = useRef(null);
  const lineMidRef = useRef(null);
  const lineBotRef = useRef(null);
  const profileRef = useRef(null);
  const profileButtonRef = useRef(null);

  const iconTlRef = useRef(null);
  const menuTlRef = useRef(null);
  const lastScrollY = useRef(0);
  const loggingOutRef = useRef(false);
  const waitingForRevealRef = useRef(!revealReady);

  // Coordinated reveal after first-visit cinematic intro cut
  useLayoutEffect(() => {
    if (!revealReady || !waitingForRevealRef.current || !headerRef.current) return;
    waitingForRevealRef.current = false;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: -10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          ease: "power2.out",
          clearProps: "opacity,transform",
        }
      );
    }, headerRef);

    return () => ctx.revert();
  }, [revealReady]);

  const closeMenus = useCallback(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setProfileOpen(false);
    setMenuOpen((prev) => {
      if (!prev) setMenuRendered(true);
      return !prev;
    });
  }, []);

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

  const { pathname, hash } = location;

  const isLinkActive = (href) => {
    if (href === "/" || href === "/#home") {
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
      gsap.set(top, { y: menuOpen ? 5 : 0, rotation: menuOpen ? 45 : 0 });
      gsap.set(mid, { opacity: menuOpen ? 0 : 1, scaleX: menuOpen ? 0 : 1 });
      gsap.set(bot, { y: menuOpen ? -5 : 0, rotation: menuOpen ? -45 : 0 });
      return;
    }

    iconTlRef.current = gsap
      .timeline({ defaults: { duration: 0.3, ease: "power3.out" } })
      .to(top, { y: menuOpen ? 5 : 0, rotation: menuOpen ? 45 : 0 }, 0)
      .to(mid, { opacity: menuOpen ? 0 : 1, scaleX: menuOpen ? 0 : 1, duration: 0.2 }, 0)
      .to(bot, { y: menuOpen ? -5 : 0, rotation: menuOpen ? -45 : 0 }, 0);
  }, [menuOpen]);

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

      const items = panel.querySelectorAll(".js-sm-item-inner");
      const numbers = panel.querySelectorAll(".js-sm-num");
      const footerBlocks = panel.querySelectorAll(".js-sm-footer");

      if (prefersReduced) {
        if (menuOpen) {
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
          if (!menuOpen) {
            setMenuRendered(false);
          }
        },
      });
      menuTlRef.current = tl;

      if (menuOpen) {
        gsap.set([panel, ...layers], { xPercent: 100 });
        gsap.set(items, { yPercent: 130, rotate: 6, opacity: 0 });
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
            { xPercent: 0, duration: 0.45, ease: "power4.out" },
            idx * 0.06
          );
        });

        const panelStart = layers.length ? layers.length * 0.06 + 0.04 : 0;
        tl.to(
          panel,
          { xPercent: 0, duration: 0.54, ease: "power4.out" },
          panelStart
        );

        if (items.length) {
          tl.to(
            items,
            {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              duration: 0.72,
              ease: "power4.out",
              stagger: 0.07,
              clearProps: "transform",
            },
            panelStart + 0.12
          );
        }

        if (numbers.length) {
          tl.to(
            numbers,
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power2.out",
              stagger: 0.07,
              clearProps: "opacity,transform",
            },
            panelStart + 0.2
          );
        }

        if (footerBlocks.length) {
          tl.to(
            footerBlocks,
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power3.out",
              stagger: 0.06,
              clearProps: "opacity,transform",
            },
            panelStart + 0.3
          );
        }
      } else {
        if (backdrop) {
          tl.to(
            backdrop,
            { opacity: 0, duration: 0.25, ease: "power2.in", pointerEvents: "none" },
            0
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
          0
        );
      }
    }, menuContainerRef);

    return () => {
      menuTlRef.current?.kill();
      ctx.revert();
    };
  }, [menuOpen, menuRendered]);

  // Auto-close mobile drawer if viewport expands to desktop (lg >= 1024px)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onResize = (e) => {
      if (e.matches) {
        setMenuOpen(false);
        setMenuRendered(false);
      }
    };
    mq.addEventListener("change", onResize);
    return () => mq.removeEventListener("change", onResize);
  }, []);

  useEffect(() => {
    return () => {
      iconTlRef.current?.kill();
      menuTlRef.current?.kill();
    };
  }, []);

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY.current;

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
        !panelRef.current?.contains(event.target) &&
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

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 mx-auto max-w-[1450px] bg-transparent px-0 pt-[env(safe-area-inset-top)] transition-transform duration-300 ease-out lg:top-4 lg:px-10 lg:pt-0 ${
        visible || menuOpen || profileOpen
          ? "translate-y-0"
          : "-translate-y-[120%]"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`flex items-center justify-between gap-3 border-b px-4 py-2.5 backdrop-blur-md transition-colors duration-300 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:border-0 lg:bg-transparent lg:px-0 lg:py-1.5 lg:backdrop-blur-none ${
          dark
            ? "border-white/10 bg-[#07152D]/95"
            : "border-[#082052]/12 bg-[#F8F0E5]/95"
        }`}
      >
        {/* Brand Wordmark (Lastica, left) */}
        <Link
          to="/"
          onClick={closeMenus}
          aria-label="NEXTRIDES Home"
          className="flex shrink-0 items-center justify-self-start transition-colors"
        >
          <BrandLogo
            className={
              dark
                ? "text-[15px] tracking-[0.22em] text-[#F8F0E5] sm:text-base sm:tracking-[0.24em]"
                : "subpixel-antialiased text-[15px] tracking-[0.23em] text-[#082052] sm:text-base sm:tracking-[0.25em]"
            }
          />
        </Link>

        {/* Desktop navigation (centred floating glass pill) */}
        <div
          className={`hidden items-center justify-center gap-1 rounded-full border px-3 py-1.5 backdrop-blur-lg transition-colors duration-300 lg:flex xl:gap-1.5 xl:px-4 ${
            dark
              ? "border-white/12 bg-[#082052]/68 shadow-[0_10px_30px_rgba(3,10,24,0.28)]"
              : "border-[#082052]/12 bg-white/75 shadow-[0_8px_24px_rgba(8,32,82,0.06)]"
          }`}
        >
          {links.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.name}
                to={link.href}
                onClick={closeMenus}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-[0.01em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] xl:px-4 ${
                  active
                    ? dark
                      ? "bg-white/12 text-[#F8F0E5]"
                      : "bg-[#082052]/10 text-[#082052]"
                    : dark
                      ? "text-[#F8F0E5]/80 hover:bg-white/[0.06] hover:text-[#F8F0E5]"
                      : "text-[#52627A] hover:bg-[#082052]/[0.06] hover:text-[#082052]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Desktop actions (right) */}
        <div className="hidden shrink-0 items-center justify-end gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
              dark
                ? "border-white/20 bg-[#082052]/45 text-[#F8F0E5] hover:border-[#80AFFF]/60 hover:bg-[#082052]/70"
                : "border-[#082052]/15 bg-white/80 text-[#082052] hover:border-[#082052]/30 hover:bg-white"
            }`}
          >
            <ThemeToggleIcon dark={dark} size={17} />
          </button>

          {loading ? (
            <div
              aria-hidden="true"
              className={`h-10 w-[132px] animate-pulse rounded-lg border ${
                dark
                  ? "border-white/15 bg-white/10"
                  : "border-[#082052]/15 bg-[#082052]/10"
              }`}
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
                className={`inline-flex h-10 items-center gap-2 rounded-lg border pl-2 pr-3 text-xs font-semibold backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
                  dark
                    ? "border-white/20 bg-[#082052]/55 text-[#F8F0E5] hover:border-[#80AFFF]/60 hover:bg-[#082052]/75"
                    : "border-[#082052]/15 bg-white/70 text-[#082052] hover:border-[#082052]/30 hover:bg-white/90"
                }`}
              >
                <UserAvatar
                  user={user}
                  className="h-6 w-6 text-[11px]"
                  fallbackClassName={
                    dark
                      ? "bg-[#F8F0E5] text-[#082052]"
                      : "bg-[#082052] text-[#F8F0E5]"
                  }
                />
                <span className="max-w-[96px] truncate">
                  {getFirstName(user)}
                </span>
                <FiChevronDown
                  size={14}
                  className={`shrink-0 transition-transform ${
                    dark ? "text-white/70" : "text-[#082052]/70"
                  } ${profileOpen ? "rotate-180" : ""}`}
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
              <FiUser size={14} className="shrink-0 text-[#082052]/85" aria-hidden="true" />
              <span>Sign In / Sign Up</span>
              <FiArrowUpRight
                size={14}
                className="shrink-0 text-[#082052]/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          {!loading &&
            (isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  if (pathname.startsWith("/profile")) {
                    if (window.history.length > 1) {
                      navigate(-1);
                    } else {
                      navigate("/");
                    }
                  } else {
                    navigate("/profile");
                  }
                }}
                aria-label={
                  pathname.startsWith("/profile")
                    ? "Close Profile"
                    : "My Profile"
                }
                aria-pressed={pathname.startsWith("/profile")}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
                  pathname.startsWith("/profile")
                    ? "border-[#80AFFF] ring-2 ring-[#80AFFF]/30"
                    : dark
                      ? "border-white/20 bg-[#082052]/70 text-[#F5F0E7] hover:border-[#80AFFF]"
                      : "border-[#082052]/15 bg-white text-[#082052] hover:border-[#082052]/35"
                }`}
              >
                <UserAvatar
                  user={user}
                  className="h-8 w-8 text-xs"
                  fallbackClassName={
                    dark
                      ? "bg-transparent text-[#F5F0E7]"
                      : "bg-transparent text-[#082052]"
                  }
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  setAuthModalMode("login");
                }}
                className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#082052]/12 bg-[#F5F0E7] px-3 text-xs font-bold tracking-[0.02em] text-[#082052] transition-all duration-200 hover:bg-[#EFE7DA] active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF]"
              >
                <FiUser size={13} className="shrink-0 text-[#082052]/85" aria-hidden="true" />
                <span>Sign In</span>
                <FiArrowUpRight
                  size={13}
                  className="shrink-0 text-[#082052]/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
              dark
                ? "border-white/20 bg-[#082052]/45 text-[#F8F0E5] hover:bg-[#082052]/70"
                : "border-[#082052]/15 bg-white/80 text-[#082052] hover:border-[#082052]/30 hover:bg-white"
            }`}
          >
            <ThemeToggleIcon dark={dark} size={17} />
          </button>

          {/* Animated 3-line hamburger -> X button (no text) */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMobileMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] ${
              dark
                ? "border-white/20 bg-[#082052]/45 text-[#F8F0E5] hover:bg-[#082052]/70"
                : "border-[#082052]/15 bg-white/80 text-[#082052] hover:border-[#082052]/30 hover:bg-white"
            }`}
          >
            <span className="relative block h-3 w-4" aria-hidden="true">
              <span ref={lineTopRef} className="nex-ham-line top-0" />
              <span ref={lineMidRef} className="nex-ham-line top-[5px]" />
              <span ref={lineBotRef} className="nex-ham-line top-[10px]" />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile-only StaggeredMenu Overlay (portaled to body to avoid parent transform clipping) */}
      {menuRendered &&
        createPortal(
          <div ref={menuContainerRef} className="lg:hidden">
            <div
              ref={backdropRef}
              onClick={() => setMenuOpen(false)}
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
              id="mobile-navigation"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="nex-sm-panel flex flex-col p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7"
            >
              {/* Top Bar */}
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  dark ? "border-white/10" : "border-[#082052]/12"
                }`}
              >
                <BrandLogo
                  className={`text-base tracking-[0.34em] ${
                    dark ? "text-[#F5F0E7]" : "text-[#082052]"
                  }`}
                  accentClassName={dark ? "text-[#7AAEFF]" : "text-[#80AFFF]"}
                />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    menuButtonRef.current?.focus();
                  }}
                  aria-label="Close menu"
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

              {/* Staggered Navigation Links */}
              <nav aria-label="Mobile menu" className="py-5">
                <ul className="space-y-2.5">
                  {links.map((link, index) => {
                    const active = isLinkActive(link.href);
                    const number = String(index + 1).padStart(2, "0");

                    return (
                      <li key={link.name} className="nex-sm-item-wrap">
                        <Link
                          to={link.href}
                          onClick={closeMenus}
                          aria-current={active ? "page" : undefined}
                          className={`nex-sm-item group py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                            dark
                              ? "focus-visible:outline-[#7AAEFF]"
                              : "focus-visible:outline-[#082052]"
                          }`}
                        >
                          <span
                            className={`js-sm-num text-[11px] font-bold tracking-[0.18em] ${
                              dark ? "text-[#7AAEFF]" : "text-[#2868C7]"
                            }`}
                          >
                            {number}
                          </span>
                          <span className="js-sm-item-inner inline-block text-2xl font-extrabold uppercase tracking-[-0.03em] sm:text-3xl">
                            {link.name}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Auth / Profile (unified unboxed rows) */}
              <div
                className={`space-y-4 border-t pt-4 ${
                  dark ? "border-white/10" : "border-[#082052]/12"
                }`}
              >
                {loading ? (
                  <div
                    aria-hidden="true"
                    className={`js-sm-footer h-11 w-full animate-pulse rounded-lg ${
                      dark ? "bg-white/10" : "bg-[#082052]/10"
                    }`}
                  />
                ) : isAuthenticated ? (
                  <div className="space-y-3">
                    {/* Integrated user row (no boxed card) */}
                    <div className="js-sm-footer flex items-center gap-3 py-1">
                      <UserAvatar
                        user={user}
                        className="h-8 w-8 text-xs"
                        fallbackClassName={
                          dark
                            ? "bg-[#F8F0E5] text-[#07152D]"
                            : "bg-[#082052] text-[#F8F0E5]"
                        }
                      />
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-bold ${
                            dark ? "text-[#F5F0E7]" : "text-[#082052]"
                          }`}
                        >
                          {user?.name || "NEXTRIDE User"}
                        </p>
                        {user?.email && (
                          <p
                            className={`truncate text-xs ${
                              dark ? "text-white/60" : "text-[#52627A]"
                            }`}
                          >
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Unified account links with matching staggered text reveal */}
                    <div
                      className={`space-y-1 border-t pt-3 ${
                        dark ? "border-white/10" : "border-[#082052]/12"
                      }`}
                    >
                      {user?.role === "admin" && (
                        <div className="nex-sm-item-wrap">
                          <Link
                            to="/admin"
                            onClick={closeMenus}
                            className={`flex min-h-10 items-center py-1 text-base font-bold tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 ${
                              dark
                                ? "text-[#F5F0E7] hover:text-[#7AAEFF] focus-visible:outline-[#7AAEFF]"
                                : "text-[#082052] hover:text-[#2868C7] focus-visible:outline-[#082052]"
                            }`}
                          >
                            <span className="js-sm-item-inner inline-flex items-center gap-3">
                              <FiGrid
                                size={16}
                                className={`shrink-0 ${
                                  dark ? "text-[#7AAEFF]" : "text-[#2868C7]"
                                }`}
                              />
                              Admin Dashboard
                            </span>
                          </Link>
                        </div>
                      )}

                      <div className="nex-sm-item-wrap">
                        <Link
                          to="/profile"
                          onClick={closeMenus}
                          className={`flex min-h-10 items-center py-1 text-base font-bold tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 ${
                            dark
                              ? "text-[#F5F0E7] hover:text-[#7AAEFF] focus-visible:outline-[#7AAEFF]"
                              : "text-[#082052] hover:text-[#2868C7] focus-visible:outline-[#082052]"
                          }`}
                        >
                          <span className="js-sm-item-inner inline-flex items-center gap-3">
                            <FiUser
                              size={16}
                              className={`shrink-0 ${
                                dark ? "text-[#7AAEFF]" : "text-[#2868C7]"
                              }`}
                            />
                            My Profile
                          </span>
                        </Link>
                      </div>

                      <div className="nex-sm-item-wrap">
                        <Link
                          to="/my-bookings"
                          onClick={closeMenus}
                          className={`flex min-h-10 items-center py-1 text-base font-bold tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 ${
                            dark
                              ? "text-[#F5F0E7] hover:text-[#7AAEFF] focus-visible:outline-[#7AAEFF]"
                              : "text-[#082052] hover:text-[#2868C7] focus-visible:outline-[#082052]"
                          }`}
                        >
                          <span className="js-sm-item-inner inline-flex items-center gap-3">
                            <FiCalendar
                              size={16}
                              className={`shrink-0 ${
                                dark ? "text-[#7AAEFF]" : "text-[#2868C7]"
                              }`}
                            />
                            My Bookings
                          </span>
                        </Link>
                      </div>

                      <div className="nex-sm-item-wrap">
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={loggingOut}
                          className={`flex min-h-10 w-full items-center py-1 text-left text-base font-bold tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                            dark
                              ? "text-rose-300 hover:text-rose-200 focus-visible:outline-rose-300"
                              : "text-red-600 hover:text-red-700 focus-visible:outline-red-600"
                          }`}
                        >
                          <span className="js-sm-item-inner inline-flex items-center gap-3">
                            {loggingOut ? (
                              <Loader size="small" label="" />
                            ) : (
                              <FiLogOut size={16} className="shrink-0" />
                            )}
                            {loggingOut ? "Logging out..." : "Logout"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="js-sm-footer">
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        setAuthModalMode("login");
                      }}
                      className={
                        dark
                          ? `${authButtonClass} w-full`
                          : "group inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#082052] bg-[#082052] px-4 text-xs font-bold tracking-[0.02em] text-[#F8F0E5] transition-all duration-200 hover:bg-[#164DA0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082052]"
                      }
                    >
                      <FiUser
                        size={14}
                        className={`shrink-0 ${
                          dark ? "text-[#082052]/85" : "text-[#F8F0E5]/85"
                        }`}
                        aria-hidden="true"
                      />
                      <span>Sign In / Sign Up</span>
                      <FiArrowUpRight
                        size={14}
                        className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          dark ? "text-[#082052]/75" : "text-[#F8F0E5]/80"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>,
          document.body
        )}

      <AuthModal
        isOpen={Boolean(authModalMode)}
        initialMode={authModalMode || "login"}
        onClose={() => setAuthModalMode(null)}
      />

      {/* Mobile-only Fixed Bottom Navigation (Admin vs Customer) */}
      {isAuthenticated && user?.role === "admin" ? (
        <AdminBottomNav dark={dark} onNavigate={closeMenus} />
      ) : (
        createPortal(
          <nav
            aria-label="Mobile bottom navigation"
            className={`fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-lg transition-colors duration-300 md:hidden ${
              dark
                ? "border-white/10 bg-[#07152D]/95 text-[#F5F0E7]"
                : "border-[#082052]/12 bg-[#F8F0E5]/95 text-[#082052]"
            }`}
          >
            <div
              className={`mx-auto grid max-w-md gap-0.5 px-1.5 py-1.5 ${
                isAuthenticated ? "grid-cols-5" : "grid-cols-4"
              }`}
            >
              {[
                {
                  label: "Home",
                  to: "/",
                  icon: LuHouse,
                  active: pathname === "/" && (!hash || hash === "#home"),
                },
                {
                  label: "Fleet",
                  to: "/#fleet",
                  icon: LuCarFront,
                  active:
                    (pathname === "/" && hash === "#fleet") ||
                    pathname.startsWith("/cars"),
                },
                ...(isAuthenticated
                  ? [
                      {
                        label: "Packages",
                        to: "/packages",
                        icon: LuPackage,
                        active:
                          (pathname === "/" && hash === "#packages") ||
                          pathname.startsWith("/packages"),
                      },
                    ]
                  : []),
                {
                  label: "Bookings",
                  to: "/my-bookings",
                  icon: LuCalendarCheck,
                  active:
                    pathname.startsWith("/my-bookings") ||
                    pathname.startsWith("/booking"),
                },
                {
                  label: "Profile",
                  to: "/profile",
                  icon: LuUserRound,
                  active: pathname.startsWith("/profile"),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={closeMenus}
                    aria-current={item.active ? "page" : undefined}
                    className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] sm:px-2 sm:text-[11px] ${
                      item.active
                        ? dark
                          ? "bg-[#80AFFF]/16 text-[#80AFFF]"
                          : "bg-[#80AFFF]/25 text-[#082052]"
                        : dark
                          ? "text-[#F5F0E7]/70 hover:bg-white/[0.05] hover:text-[#F5F0E7]"
                          : "text-[#082052]/65 hover:bg-[#082052]/[0.05] hover:text-[#082052]"
                    }`}
                  >
                    <Icon size={19} className="shrink-0" aria-hidden="true" />
                    <span className="leading-none">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>,
          document.body
        )
      )}
    </header>
  );
}
