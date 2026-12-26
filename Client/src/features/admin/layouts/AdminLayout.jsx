import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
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
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";

const navItems = [
  { to: "/admin", label: "Overview", icon: FiGrid, end: true },
  { to: "/admin/cars", label: "Cars", icon: FiTruck },
  { to: "/admin/bookings", label: "Bookings", icon: FiCalendar },
  { to: "/admin/local-packages", label: "Local Packages", icon: FiClock },
  { to: "/admin/tour-packages", label: "Tour Packages", icon: FiMap },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-dvh bg-[#F8F0E5]/45 text-[#082052]">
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
        <Link
          to="/"
          className="text-xs font-semibold text-[#082052]/70 hover:text-[#082052]"
        >
          View Site
        </Link>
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
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#082052] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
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

          <nav className="flex-1 space-y-1 px-3 py-5">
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
                className="flex items-center justify-center gap-2 rounded-lg bg-[#F8F0E5] px-3 py-2 text-xs font-bold text-[#082052] transition-colors hover:bg-white"
              >
                <FiLogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
