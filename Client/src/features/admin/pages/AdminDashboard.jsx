import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../../components/Loader";
import {
  FiTruck,
  FiCheckCircle,
  FiSlash,
  FiCalendar,
  FiClock,
  FiXCircle,
  FiArrowRight,
  FiPhone,
} from "react-icons/fi";
import { getAdminStats } from "../../../services/admin.service";
import {
  getBusinessContact,
  updateBusinessContact,
} from "../../../services/settings.service";

const statusBadgeStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-700 border-slate-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
};

const formatCurrency = (amount) => {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [countryCode, setCountryCode] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState("");

  useEffect(() => {
    getBusinessContact()
      .then((phone) => {
        if (!phone) return;
        setSavedPhone(phone);
        if (phone.startsWith("+91")) {
          setCountryCode("+91");
          setPhoneInput(phone.slice(3).trim());
        } else {
          setPhoneInput(phone);
        }
      })
      .catch(() => {});
  }, []);

  const handleSavePhone = async (e) => {
    e.preventDefault();
    if (savingPhone) return;
    setPhoneError("");
    setPhoneSuccess("");

    const digits = phoneInput.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      setPhoneError("Enter a valid phone number (8 to 15 digits).");
      return;
    }

    const fullNumber = `${countryCode}${digits}`;
    try {
      setSavingPhone(true);
      const updated = await updateBusinessContact(fullNumber);
      setSavedPhone(updated || fullNumber);
      setPhoneSuccess("Business booking phone number saved.");
    } catch (err) {
      setPhoneError(err?.message || "Failed to save phone number.");
    } finally {
      setSavingPhone(false);
    }
  };

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await getAdminStats();
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard stats.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[70dvh] w-full items-center justify-center text-[#082052]">
        <Loader size="medium" label="Loading dashboard statistics" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const statCards = [
    { label: "Total Cars", value: stats?.cars?.total ?? 0, icon: FiTruck },
    { label: "Available Cars", value: stats?.cars?.available ?? 0, icon: FiCheckCircle },
    { label: "Unavailable Cars", value: stats?.cars?.unavailable ?? 0, icon: FiSlash },
    { label: "Total Bookings", value: stats?.bookings?.total ?? 0, icon: FiCalendar },
    { label: "Pending Bookings", value: stats?.bookings?.pending ?? 0, icon: FiClock },
    { label: "Confirmed Bookings", value: stats?.bookings?.confirmed ?? 0, icon: FiCheckCircle },
    { label: "Cancelled Bookings", value: stats?.bookings?.cancelled ?? 0, icon: FiXCircle },
    { label: "Rejected Bookings", value: stats?.bookings?.rejected ?? 0, icon: FiSlash },
  ];

  const recentBookings = stats?.recentBookings || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#082052] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#082052]/65">
            Real-time fleet, booking, and package operations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/cars/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F8F0E5] px-4 py-2.5 text-xs font-bold text-[#082052] ring-1 ring-[#082052]/15 transition-colors hover:bg-[#082052] hover:text-white"
          >
            Add New Car
            <FiArrowRight size={14} />
          </Link>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-[#082052] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#082052]/90"
          >
            Manage Bookings
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#082052]/60">
                {label}
              </span>
              <span className="rounded-lg bg-[#F8F0E5] p-2 text-[#082052]">
                <Icon size={16} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#082052]">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/admin/cars"
          className="group rounded-2xl border border-[#082052]/10 bg-white p-5 transition-colors hover:border-[#082052]/30"
        >
          <p className="text-sm font-bold text-[#082052]">Fleet Management</p>
          <p className="mt-1 text-xs text-[#082052]/65">
            Manage cars, driver charges, negotiable pricing, and availability.
          </p>
        </Link>
        <Link
          to="/admin/local-packages"
          className="group rounded-2xl border border-[#082052]/10 bg-white p-5 transition-colors hover:border-[#082052]/30"
        >
          <p className="text-sm font-bold text-[#082052]">Local Packages</p>
          <p className="mt-1 text-xs text-[#082052]/65">
            Configure hourly packages, included km, and extra rates.
          </p>
        </Link>
        <Link
          to="/admin/tour-packages"
          className="group rounded-2xl border border-[#082052]/10 bg-white p-5 transition-colors hover:border-[#082052]/30"
        >
          <p className="text-sm font-bold text-[#082052]">Tour Packages</p>
          <p className="mt-1 text-xs text-[#082052]/65">
            Manage outstation tour itineraries, destinations, and car pricing.
          </p>
        </Link>
      </div>

      {/* Recent Bookings */}
      <div className="rounded-2xl border border-[#082052]/10 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[#082052]/10 px-6 py-4">
          <h2 className="text-base font-bold text-[#082052]">
            Recent Bookings
          </h2>
          <Link
            to="/admin/bookings"
            className="text-xs font-bold text-[#082052] hover:underline"
          >
            View All
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#082052]/60">
            No bookings found yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#082052]/10 bg-[#F8F0E5]/50 text-xs font-bold uppercase tracking-wider text-[#082052]/70">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Car</th>
                  <th className="px-6 py-3">Route</th>
                  <th className="px-6 py-3">Est. Fare</th>
                  <th className="px-6 py-3">Driver Charge</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#082052]/10">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-[#F8F0E5]/25">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#082052]">
                        {booking.user?.name || "Customer"}
                      </p>
                      <p className="text-xs text-[#082052]/60">
                        {booking.phone}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 font-medium text-[#082052]">
                      {booking.car
                        ? `${booking.car.brand} ${booking.car.model}`
                        : "N/A"}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#082052]/80">
                      {booking.pickupLocation} → {booking.dropLocation}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-[#082052]">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                    <td className="px-6 py-3.5 text-[#082052]/80">
                      {formatCurrency(booking.driverCharge ?? 0)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                          statusBadgeStyles[booking.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/admin/bookings/${booking._id}`}
                        className="text-xs font-bold text-[#082052] hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Business Settings - Contact Information */}
      <div className="rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#082052]/10 pb-4">
          <div className="flex items-center gap-2.5">
            <FiPhone className="text-[#082052]" size={18} />
            <div>
              <h2 className="text-base font-bold text-[#082052]">
                Business Settings — Contact Information
              </h2>
              <p className="text-xs text-[#082052]/60">
                Primary booking phone number used for homepage Call Now buttons.
              </p>
            </div>
          </div>
          {savedPhone && (
            <span className="rounded-full bg-[#F8F0E5] px-3 py-1 text-xs font-semibold text-[#082052]">
              Saved: {savedPhone}
            </span>
          )}
        </div>

        <form onSubmit={handleSavePhone} className="mt-5 max-w-xl space-y-4">
          <div>
            <label
              htmlFor="admin-booking-phone"
              className="mb-1.5 block text-xs font-semibold text-[#082052]"
            >
              Primary Booking Phone Number
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                disabled={savingPhone}
                className="h-11 rounded-xl border border-[#082052]/20 bg-[#F8FAFC] px-3 text-sm font-semibold text-[#082052] outline-none focus:border-[#082052]"
              >
                <option value="+91">+91 (IN)</option>
                <option value="+1">+1 (US)</option>
                <option value="+44">+44 (UK)</option>
                <option value="+971">+971 (AE)</option>
              </select>
              <input
                id="admin-booking-phone"
                type="tel"
                inputMode="numeric"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setPhoneError("");
                  setPhoneSuccess("");
                }}
                disabled={savingPhone}
                placeholder={phoneError || "Enter 10-digit phone number"}
                aria-invalid={Boolean(phoneError)}
                className={`h-11 flex-1 rounded-xl border bg-[#F8FAFC] px-4 text-sm font-medium text-[#082052] outline-none ${
                  phoneError
                    ? "border-red-500 placeholder:text-red-500"
                    : "border-[#082052]/20 focus:border-[#082052]"
                }`}
              />
            </div>
          </div>

          {phoneSuccess && (
            <p className="text-xs font-semibold text-emerald-700" role="status">
              {phoneSuccess}
            </p>
          )}
          {phoneError && (
            <p className="text-xs font-semibold text-red-600" role="alert">
              {phoneError}
            </p>
          )}

          <button
            type="submit"
            disabled={savingPhone}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#082052] px-5 text-xs font-bold tracking-wider text-[#F8F0E5] transition-colors hover:bg-[#10264B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingPhone && <Loader size="small" label="" />}
            <span>{savingPhone ? "Saving..." : "Save Changes"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
