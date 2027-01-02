import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import {
  LuCalendarCheck,
  LuCarFront,
  LuHouse,
  LuPackage,
  LuUserRound,
} from "react-icons/lu";
import useAuth from "../hooks/useAuth";
import AdminBottomNav from "../features/admin/components/AdminBottomNav";

export default function MobileBottomNav({ dark = false, onNavigate }) {
  const { pathname, hash } = useLocation();
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user?.role === "admin") {
    return <AdminBottomNav dark={dark} onNavigate={onNavigate} />;
  }

  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  const items = [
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
        (pathname === "/" && hash === "#fleet") || pathname.startsWith("/cars"),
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
        pathname.startsWith("/my-bookings") || pathname.startsWith("/booking"),
    },
    {
      label: "Profile",
      to: "/profile",
      icon: LuUserRound,
      active: pathname.startsWith("/profile") || isAuthRoute,
    },
  ];

  return createPortal(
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
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onNavigate}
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
  );
}
