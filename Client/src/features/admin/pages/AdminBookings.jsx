import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../../components/Loader";
import { FiSearch, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { getAdminBookings } from "../../../services/admin.service";

const STATUS_FILTERS = ["all", "pending", "confirmed", "cancelled", "rejected"];

const statusBadgeStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-700 border-slate-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
};

const formatCurrency = (val) => {
  if (typeof val !== "number" || !Number.isFinite(val)) return "—";
  return `₹${val.toLocaleString("en-IN")}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalBookings: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = { page, limit: 15 };
      if (statusFilter !== "all") params.status = statusFilter;
      const data = await getAdminBookings(params);
      setBookings(data?.bookings || []);
      setPagination(
        data?.pagination || { currentPage: 1, totalPages: 1, totalBookings: 0 }
      );
    } catch (err) {
      setError(err.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    void Promise.resolve().then(fetchBookings);
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b._id?.toLowerCase().includes(q) ||
        b.user?.name?.toLowerCase().includes(q) ||
        b.phone?.toLowerCase().includes(q)
    );
  }, [bookings, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#082052] sm:text-3xl">
          Bookings Management
        </h1>
        <p className="mt-1 text-sm text-[#082052]/65">
          Review customer requests, set final agreed fares, and manage booking statuses.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#082052]/10 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <FiSearch
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#082052]/45"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by booking ID, customer name, or phone..."
            className="h-10 w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/30 pl-10 pr-3 text-sm text-[#082052] outline-none focus:border-[#082052]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition-colors ${
                statusFilter === status
                  ? "bg-[#082052] text-white"
                  : "bg-[#F8F0E5]/60 text-[#082052] hover:bg-[#F8F0E5]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[70dvh] w-full items-center justify-center text-[#082052]">
          <Loader size="medium" label="Loading bookings" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-[#082052]/10 bg-white p-10 text-center text-sm text-[#082052]/65">
          No bookings found for the selected filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#082052]/10 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#082052]/10 bg-[#F8F0E5]/50 text-xs font-bold uppercase tracking-wider text-[#082052]/70">
                <tr>
                  <th className="px-5 py-3.5">Booking ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Car</th>
                  <th className="px-5 py-3.5">Route & Date</th>
                  <th className="px-5 py-3.5">Est. Fare</th>
                  <th className="px-5 py-3.5">Driver</th>
                  <th className="px-5 py-3.5">Final Fare</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#082052]/10">
                {filteredBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-[#F8F0E5]/20">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#082052]/80">
                      #{booking._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#082052]">
                        {booking.user?.name || "Customer"}
                      </p>
                      <p className="text-xs text-[#082052]/60">{booking.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#082052]">
                      {booking.car
                        ? `${booking.car.brand} ${booking.car.model}`
                        : "N/A"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#082052]/80">
                      <p className="font-medium">
                        {booking.pickupLocation} → {booking.dropLocation}
                      </p>
                      <p className="text-[#082052]/60">
                        {formatDate(booking.startDate)} • {booking.tripType}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#082052]">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-[#082052]/80">
                      {formatCurrency(booking.driverCharge ?? 0)}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#082052]">
                      {booking.finalAgreedFare !== null &&
                      booking.finalAgreedFare !== undefined
                        ? formatCurrency(booking.finalAgreedFare)
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                          statusBadgeStyles[booking.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/admin/bookings/${booking._id}`}
                        className="rounded-lg bg-[#F8F0E5] px-3 py-1.5 text-xs font-bold text-[#082052] hover:bg-[#082052] hover:text-white"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#082052]/10 px-5 py-3.5 text-xs">
              <span className="text-[#082052]/65">
                Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalBookings} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-[#082052]/15 p-1.5 text-[#082052] disabled:opacity-40"
                >
                  <FiChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-[#082052]/15 p-1.5 text-[#082052] disabled:opacity-40"
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
