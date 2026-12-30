import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ConfirmModal from "../../../components/ConfirmModal";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import {
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiFilter,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiTruck,
  FiX,
} from "react-icons/fi";
import {
  getAdminBookings,
  getAdminStats,
  updateAdminBookingStatus,
} from "../../../services/admin.service";

const FILTER_OPTIONS = [
  { key: "all", label: "All Bookings" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
  { key: "completed", label: "Completed" },
];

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

const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toDateKey = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalBookings: 0,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const filterMenuRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedId, setExpandedId] = useState(null);
  const [fareDrafts, setFareDrafts] = useState({});
  const [processingId, setProcessingId] = useState("");
  const [processingAction, setProcessingAction] = useState("");
  const processingRef = useRef(false);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectError, setRejectError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch {
      // Keep existing stats if refresh fails
    }
  }, []);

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
    void Promise.resolve().then(fetchStats);
  }, [fetchStats]);

  useEffect(() => {
    void Promise.resolve().then(fetchBookings);
  }, [fetchBookings]);

  useEffect(() => {
    if (!filterMenuOpen) return undefined;
    const handleOutside = (e) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setFilterMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setFilterMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [filterMenuOpen]);

  const getFareValue = (booking) => {
    if (Object.prototype.hasOwnProperty.call(fareDrafts, booking._id)) {
      return fareDrafts[booking._id];
    }
    if (booking.finalAgreedFare !== null && booking.finalAgreedFare !== undefined) {
      return String(booking.finalAgreedFare);
    }
    if (typeof booking.totalPrice === "number") {
      return String(booking.totalPrice);
    }
    return "";
  };

  const handleConfirmBooking = async (booking) => {
    if (processingRef.current || booking.status !== "pending") return;

    const rawFare = getFareValue(booking);
    const parsedFare = Number(rawFare);
    if (rawFare === "" || !Number.isFinite(parsedFare) || parsedFare < 0) {
      notify.error("Enter a valid non-negative Final Agreed Fare to confirm.");
      return;
    }

    processingRef.current = true;
    setProcessingId(booking._id);
    setProcessingAction("confirmed");

    try {
      const updated = await updateAdminBookingStatus(booking._id, {
        status: "confirmed",
        finalAgreedFare: parsedFare,
      });
      setBookings((prev) =>
        prev.map((item) => (item._id === booking._id ? updated : item))
      );
      void fetchStats();
      notify.success("Booking confirmed.");
    } catch (err) {
      notify.error(err?.message || "Failed to confirm booking.");
    } finally {
      processingRef.current = false;
      setProcessingId("");
      setProcessingAction("");
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget || processingRef.current || rejectTarget.status !== "pending") {
      return;
    }

    processingRef.current = true;
    setProcessingId(rejectTarget._id);
    setProcessingAction("rejected");
    setRejectError("");

    try {
      const updated = await updateAdminBookingStatus(rejectTarget._id, {
        status: "rejected",
      });
      setBookings((prev) =>
        prev.map((item) => (item._id === rejectTarget._id ? updated : item))
      );
      setRejectTarget(null);
      void fetchStats();
      notify.success("Booking rejected.");
    } catch (err) {
      setRejectError(err?.message || "Failed to reject booking.");
    } finally {
      processingRef.current = false;
      setProcessingId("");
      setProcessingAction("");
    }
  };

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matched = bookings.filter((b) => {
      if (q) {
        const matchesQuery =
          b._id?.toLowerCase().includes(q) ||
          b.user?.name?.toLowerCase().includes(q) ||
          b.phone?.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (dateFilter) {
        const journeyKey = toDateKey(b.startDate);
        if (journeyKey !== dateFilter) return false;
      }

      return true;
    });

    if (statusFilter === "all") {
      return [...matched].sort((a, b) => {
        if (a.status === "pending" && b.status !== "pending") return -1;
        if (a.status !== "pending" && b.status === "pending") return 1;
        return 0;
      });
    }

    return matched;
  }, [bookings, search, dateFilter, statusFilter]);

  const statusCounts = useMemo(
    () => ({
      all: stats?.bookings?.total ?? pagination.totalBookings ?? bookings.length,
      pending: stats?.bookings?.pending ?? 0,
      confirmed: stats?.bookings?.confirmed ?? 0,
      rejected: stats?.bookings?.rejected ?? 0,
      cancelled: stats?.bookings?.cancelled ?? 0,
      completed: stats?.bookings?.completed ?? 0,
    }),
    [stats, pagination.totalBookings, bookings.length]
  );

  const selectedFilterOption =
    FILTER_OPTIONS.find((opt) => opt.key === statusFilter) || FILTER_OPTIONS[0];

  const hasLocalFilter = search.trim() !== "" || dateFilter !== "";
  const displayedCount = hasLocalFilter
    ? filteredBookings.length
    : statusFilter === "all"
    ? pagination.totalBookings || filteredBookings.length
    : pagination.totalBookings || filteredBookings.length;

  const listHeadingLabel =
    statusFilter === "all"
      ? "All Bookings"
      : `${selectedFilterOption.label} Bookings`;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-[var(--nex-text)] sm:text-2xl">
            Booking Operations
          </h1>
          <p className="mt-0.5 hidden text-xs text-[var(--nex-text-muted)] sm:block">
            Search, filter, review details, and confirm or reject incoming bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void fetchBookings();
            void fetchStats();
          }}
          disabled={loading}
          aria-label="Refresh bookings"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF] disabled:opacity-50 sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3"
        >
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* 1. Full-width Compact Top Search Bar */}
      <div className="relative w-full">
        <FiSearch
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name, booking ID, or phone..."
          className="h-9 w-full rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] pl-9 pr-8 text-xs text-[var(--nex-text)] outline-none transition-colors focus:border-[var(--nex-focus-ring)]"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
          >
            <FiX size={13} />
          </button>
        )}
      </div>

      {/* 2 & 3. Single Booking Filter Menu (with Date Filter Inside) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div ref={filterMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setFilterMenuOpen((prev) => !prev)}
            aria-expanded={filterMenuOpen}
            aria-haspopup="menu"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] px-3 text-xs font-bold text-[var(--nex-text)] transition-colors hover:border-[#80AFFF]"
          >
            <FiFilter size={13} className="text-[#80AFFF]" />
            <span>{selectedFilterOption.label}</span>
            {dateFilter && (
              <span className="rounded bg-[#80AFFF]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#80AFFF]">
                {formatDate(dateFilter)}
              </span>
            )}
            <FiChevronDown
              size={13}
              className={`text-[var(--nex-text-muted)] transition-transform ${
                filterMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {filterMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 z-30 mt-1.5 w-64 rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] p-1.5 shadow-lg"
            >
              <div className="space-y-0.5">
                {FILTER_OPTIONS.map((option) => {
                  const isActive = statusFilter === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setStatusFilter(option.key);
                        setPage(1);
                        setFilterMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)]"
                          : "text-[var(--nex-text)] hover:bg-[var(--nex-hover-bg)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isActive && <FiCheck size={12} />}
                        <span>{option.label}</span>
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          isActive
                            ? "opacity-90"
                            : "text-[var(--nex-text-muted)]"
                        }`}
                      >
                        {statusCounts[option.key] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Date Filter Inside the Same Menu */}
              <div className="mt-1.5 border-t border-[var(--nex-border)] pt-1.5">
                <button
                  type="button"
                  onClick={() => setDatePickerOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-semibold text-[var(--nex-text)] hover:bg-[var(--nex-hover-bg)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <FiCalendar size={13} className="text-[#80AFFF]" />
                    <span>Filter by Date</span>
                  </span>
                  <span className="text-[11px] text-[var(--nex-text-muted)]">
                    {dateFilter ? formatDate(dateFilter) : "Any"}
                  </span>
                </button>

                {(datePickerOpen || dateFilter) && (
                  <div className="mt-1 space-y-1.5 px-2 pb-1">
                    <input
                      type="date"
                      aria-label="Select booking journey date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="h-8 w-full rounded-md border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-2 text-xs font-semibold text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
                    />
                    {dateFilter && (
                      <button
                        type="button"
                        onClick={() => {
                          setDateFilter("");
                          setDatePickerOpen(false);
                        }}
                        className="flex w-full items-center justify-center gap-1 rounded-md border border-[var(--nex-border)] py-1 text-[11px] font-bold text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
                      >
                        <FiX size={11} />
                        Clear Date Filter
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {(statusFilter !== "all" || dateFilter || search.trim() !== "") && (
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setDateFilter("");
              setSearch("");
              setDatePickerOpen(false);
              setPage(1);
            }}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--nex-border)] px-2.5 text-[11px] font-bold text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
          >
            <FiX size={12} />
            Reset Filters
          </button>
        )}
      </div>

      {/* 4. Active List Heading & Total Result Count */}
      <div className="flex items-center justify-between border-b border-[var(--nex-border)] pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-extrabold text-[var(--nex-text)]">
            {listHeadingLabel}
          </h2>
          <span className="rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--nex-text-muted)]">
            {displayedCount}
          </span>
        </div>
        {dateFilter && (
          <span className="text-[11px] font-medium text-[var(--nex-text-muted)]">
            Date: {formatDate(dateFilter)}
          </span>
        )}
      </div>

      {/* 5. Booking List */}
      {loading ? (
        <div className="flex min-h-[36dvh] w-full items-center justify-center text-[var(--nex-text)]">
          <Loader size="medium" label="Loading bookings" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {error}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center text-xs text-[var(--nex-text-muted)]">
          No bookings found for the selected filter.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredBookings.map((booking) => {
            const isPending = booking.status === "pending";
            const isBusy = processingId === booking._id;
            const isExpanded = expandedId === booking._id;
            const carImage = booking.car?.images?.[0]?.url;
            const hasFinalFare =
              booking.finalAgreedFare !== null &&
              booking.finalAgreedFare !== undefined;
            const displayedFare = hasFinalFare
              ? booking.finalAgreedFare
              : booking.totalPrice;

            return (
              <article
                key={booking._id}
                className={`rounded-lg border bg-[var(--nex-surface)] p-3 sm:px-4 sm:py-3.5 ${
                  isPending
                    ? "border-amber-400/55"
                    : "border-[var(--nex-border)]"
                }`}
              >
                {/* Collapsed Card Summary */}
                <div className="space-y-1.5">
                  {/* Top row: Customer name + Status badge */}
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="min-w-0 truncate text-sm font-extrabold text-[var(--nex-text)]">
                      {booking.user?.name || "Customer"}
                    </h3>
                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize ${
                        statusBadgeStyles[booking.status] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Second row: Short booking ID + Booking creation date */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--nex-text-muted)]">
                    <span className="font-mono font-bold text-[var(--nex-text)]">
                      #{booking._id.slice(-6).toUpperCase()}
                    </span>
                    <span>·</span>
                    <span>Booked {formatDateTime(booking.createdAt)}</span>
                  </div>

                  {/* Third row: Pickup location -> Drop location */}
                  <div className="flex items-start gap-1.5 pt-0.5 text-xs">
                    <FiMapPin
                      size={12}
                      className="mt-0.5 shrink-0 text-[#80AFFF]"
                    />
                    <p className="min-w-0 break-words font-semibold leading-snug text-[var(--nex-text)]">
                      {booking.pickupLocation} → {booking.dropLocation}
                    </p>
                  </div>

                  {/* Fourth row: Vehicle name, Fare, Trip type & Distance */}
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--nex-border)] pt-2 text-xs">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-bold text-[var(--nex-text)]">
                        {booking.car
                          ? `${booking.car.brand} ${booking.car.model}`
                          : "N/A"}
                      </span>
                      <span className="text-[11px] capitalize text-[var(--nex-text-muted)]">
                        · {booking.tripType}
                      </span>
                      {booking.totalKm ? (
                        <span className="text-[11px] text-[var(--nex-text-muted)]">
                          · {booking.totalKm} km
                        </span>
                      ) : null}
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-[11px] text-[var(--nex-text-muted)]">
                        {hasFinalFare ? "Final: " : "Est: "}
                      </span>
                      <span className="text-xs font-extrabold text-[var(--nex-text)]">
                        {formatCurrency(displayedFare)}
                      </span>
                    </div>
                  </div>

                  {/* Bottom row: View Details control with chevron */}
                  <div className="flex items-center justify-between border-t border-[var(--nex-border)] pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === booking._id ? null : booking._id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2868C7] transition-colors hover:underline dark:text-[#80AFFF]"
                    >
                      <span>{isExpanded ? "Hide Details" : "View Details"}</span>
                      <FiChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <span className="text-[11px] text-[var(--nex-text-muted)]">
                      {formatDate(booking.startDate)}
                    </span>
                  </div>
                </div>

                {/* 6. Expandable View Details (Only for this booking) */}
                <div
                  className={`grid transition-all duration-200 ease-out ${
                    isExpanded
                      ? "mt-2.5 grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-3 border-t border-[var(--nex-border)] pt-3 text-xs">
                      {/* Customer & Booking Meta */}
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--nex-text-muted)]">
                            Customer Details
                          </p>
                          <p className="font-bold text-[var(--nex-text)]">
                            {booking.user?.name || "Customer"}
                          </p>
                          <p className="flex items-center gap-1.5 text-[var(--nex-text-muted)]">
                            <FiPhone size={11} className="shrink-0 text-[#80AFFF]" />
                            <span className="text-[var(--nex-text)]">
                              {booking.phone}
                            </span>
                          </p>
                          {booking.user?.email && (
                            <p className="flex items-center gap-1.5 break-all text-[var(--nex-text-muted)]">
                              <FiMail size={11} className="shrink-0 text-[#80AFFF]" />
                              <span>{booking.user.email}</span>
                            </p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--nex-text-muted)]">
                            Booking Information
                          </p>
                          <p className="break-all text-[var(--nex-text-muted)]">
                            <strong className="text-[var(--nex-text)]">ID:</strong>{" "}
                            <span className="font-mono">{booking._id}</span>
                          </p>
                          <p className="text-[var(--nex-text-muted)]">
                            <strong className="text-[var(--nex-text)]">
                              Created:
                            </strong>{" "}
                            {formatDateTime(booking.createdAt)}
                          </p>
                          <p className="flex items-center gap-1.5 text-[var(--nex-text-muted)]">
                            <FiClock size={11} className="shrink-0 text-[#80AFFF]" />
                            <span>
                              Journey: {formatDate(booking.startDate)}
                              {booking.pickupTime ? ` · ${booking.pickupTime}` : ""}
                            </span>
                          </p>
                          {booking.endDate && (
                            <p className="text-[var(--nex-text-muted)]">
                              <strong className="text-[var(--nex-text)]">
                                Return:
                              </strong>{" "}
                              {formatDate(booking.endDate)}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Vehicle & Fare Breakdown */}
                      <div className="grid gap-2 border-t border-[var(--nex-border)] pt-2.5 sm:grid-cols-2">
                        <div className="flex items-center gap-2.5">
                          {carImage ? (
                            <img
                              src={carImage}
                              alt={
                                booking.car
                                  ? `${booking.car.brand} ${booking.car.model}`
                                  : "Vehicle"
                              }
                              className="h-11 w-16 shrink-0 rounded-md object-cover"
                            />
                          ) : (
                            <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md border border-[var(--nex-border)] text-[var(--nex-text-muted)]">
                              <FiTruck size={15} />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[var(--nex-text)]">
                              {booking.car
                                ? `${booking.car.brand} ${booking.car.model}`
                                : "N/A"}
                            </p>
                            {booking.car?.category && (
                              <p className="text-[11px] text-[var(--nex-text-muted)]">
                                {booking.car.category}
                              </p>
                            )}
                            <p className="text-[11px] capitalize text-[var(--nex-text-muted)]">
                              {booking.tripType}
                              {booking.totalKm ? ` · ${booking.totalKm} km` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-0.5 text-[11px] text-[var(--nex-text-muted)] sm:text-right">
                          <p>
                            <strong className="text-[var(--nex-text)]">
                              Estimated Fare:
                            </strong>{" "}
                            {formatCurrency(booking.totalPrice)}
                          </p>
                          <p>
                            <strong className="text-[var(--nex-text)]">
                              Driver Charge:
                            </strong>{" "}
                            {formatCurrency(booking.driverCharge ?? 0)}
                          </p>
                          <p>
                            <strong className="text-[var(--nex-text)]">
                              Final Agreed Fare:
                            </strong>{" "}
                            {hasFinalFare
                              ? formatCurrency(booking.finalAgreedFare)
                              : "Not set"}
                          </p>
                        </div>
                      </div>

                      {/* Special Instructions */}
                      {booking.notes && (
                        <div className="border-t border-[var(--nex-border)] pt-2 text-[11px] text-[var(--nex-text-muted)]">
                          <strong className="text-[var(--nex-text)]">
                            Special Instructions:
                          </strong>{" "}
                          <span className="break-words">{booking.notes}</span>
                        </div>
                      )}

                      {/* 7. Confirm and Reject Actions (Inside Expanded Details for Pending) */}
                      <div className="border-t border-[var(--nex-border)] pt-2.5">
                        {isPending ? (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-3">
                              <label
                                htmlFor={`fare-${booking._id}`}
                                className="text-xs font-bold text-[var(--nex-text)]"
                              >
                                Final Agreed Fare (₹)
                              </label>
                              <input
                                id={`fare-${booking._id}`}
                                type="number"
                                min="0"
                                step="1"
                                value={getFareValue(booking)}
                                disabled={isBusy}
                                onChange={(e) =>
                                  setFareDrafts((prev) => ({
                                    ...prev,
                                    [booking._id]: e.target.value,
                                  }))
                                }
                                className="h-8 w-28 rounded-md border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-2.5 text-right text-xs font-bold text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-1 items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleConfirmBooking(booking)}
                                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-55 sm:flex-initial"
                                >
                                  {isBusy && processingAction === "confirmed" ? (
                                    <Loader size="small" label="" />
                                  ) : (
                                    <FiCheck size={13} />
                                  )}
                                  Confirm
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setRejectError("");
                                    setRejectTarget(booking);
                                  }}
                                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-55 sm:flex-initial dark:text-rose-300"
                                >
                                  <FiX size={13} />
                                  Reject
                                </button>
                              </div>

                              <Link
                                to={`/admin/bookings/${booking._id}`}
                                className="inline-flex h-8 items-center rounded-md border border-[var(--nex-border)] px-2.5 text-[11px] font-bold text-[var(--nex-text)] hover:border-[#80AFFF]"
                              >
                                Full Page
                              </Link>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-[var(--nex-text-muted)]">
                              Status:{" "}
                              <strong className="capitalize text-[var(--nex-text)]">
                                {booking.status}
                              </strong>
                            </span>
                            <Link
                              to={`/admin/bookings/${booking._id}`}
                              className="inline-flex h-8 items-center rounded-md border border-[var(--nex-border)] px-2.5 text-[11px] font-bold text-[var(--nex-text)] hover:border-[#80AFFF]"
                            >
                              Full Page
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] px-3.5 py-2 text-xs">
          <span className="text-[var(--nex-text-muted)]">
            Page {pagination.currentPage} of {pagination.totalPages} (
            {pagination.totalBookings} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-[var(--nex-border)] p-1.5 text-[var(--nex-text)] disabled:opacity-40"
            >
              <FiChevronLeft size={15} />
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-[var(--nex-border)] p-1.5 text-[var(--nex-text)] disabled:opacity-40"
            >
              <FiChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Reject Confirmation Dialog */}
      <ConfirmModal
        isOpen={Boolean(rejectTarget)}
        title="Reject Booking Request?"
        subtitle={
          rejectTarget
            ? `#${rejectTarget._id.slice(-6).toUpperCase()} · ${
                rejectTarget.user?.name || "Customer"
              }`
            : ""
        }
        description={
          rejectTarget
            ? `Are you sure you want to reject the booking from ${rejectTarget.pickupLocation} to ${rejectTarget.dropLocation}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Reject Booking"
        cancelLabel="Keep Pending"
        loadingLabel="Rejecting..."
        variant="danger"
        loading={
          Boolean(rejectTarget) &&
          processingId === rejectTarget._id &&
          processingAction === "rejected"
        }
        error={rejectError}
        onClose={() => {
          if (!processingRef.current) {
            setRejectTarget(null);
            setRejectError("");
          }
        }}
        onConfirm={handleRejectConfirm}
      />
    </div>
  );
}
