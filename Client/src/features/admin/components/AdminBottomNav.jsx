import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import {
  LuCalendarCheck,
  LuHouse,
  LuLayoutDashboard,
  LuPackage,
  LuUserRound,
} from "react-icons/lu";

export default function AdminBottomNav({ dark = false, onNavigate }) {
  const { pathname } = useLocation();

  const isPackages =
    pathname.startsWith("/admin/tour-packages") ||
    pathname.startsWith("/admin/local-packages");
  const isBookings = pathname.startsWith("/admin/bookings");
  const isProfile = pathname.startsWith("/admin/profile");
  const isDashboard =
    pathname.startsWith("/admin") &&
    !isBookings &&
    !isPackages &&
    !isProfile;

  const items = [
    {
      label: "Home",
      to: "/",
      icon: LuHouse,
      active: pathname === "/",
    },
    {
      label: "Dashboard",
      to: "/admin",
      icon: LuLayoutDashboard,
      active: isDashboard,
    },
    {
      label: "Bookings",
      to: "/admin/bookings",
      icon: LuCalendarCheck,
      active: isBookings,
    },
    {
      label: "Packages",
      to: "/admin/tour-packages",
      icon: LuPackage,
      active: isPackages,
    },
    {
      label: "Profile",
      to: "/admin/profile",
      icon: LuUserRound,
      active: isProfile,
    },
  ];

  return createPortal(
    <nav
      aria-label="Admin mobile bottom navigation"
      className={`fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-lg transition-colors duration-300 md:hidden ${
        dark
          ? "border-white/10 bg-[#07152D]/95 text-[#F5F0E7]"
          : "border-[#082052]/12 bg-[#F8F0E5]/95 text-[#082052]"
      }`}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-0.5 px-1.5 py-1.5">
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
