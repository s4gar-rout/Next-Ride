import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import notify from "../../../lib/notify";
import { FiPlus, FiSearch, FiEdit2, FiTrash2 } from "react-icons/fi";
import ConfirmModal from "../../../components/ConfirmModal";
import Loader from "../../../components/Loader";
import {
  deleteAdminCar,
  getAdminCars,
  toggleAdminCarAvailability,
} from "../../../services/admin.service";

const formatCurrency = (val) => {
  if (typeof val !== "number" || !Number.isFinite(val)) return "—";
  return `₹${val.toLocaleString("en-IN")}`;
};

export default function AdminCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCars = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminCars({ limit: 100 });
      setCars(data?.cars || []);
    } catch (err) {
      setError(err.message || "Failed to load cars.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchCars);
  }, [fetchCars]);

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cars.filter((car) => {
      if (availabilityFilter === "available" && !car.isAvailable) return false;
      if (availabilityFilter === "unavailable" && car.isAvailable) return false;
      if (!q) return true;
      return (
        car.brand?.toLowerCase().includes(q) ||
        car.model?.toLowerCase().includes(q) ||
        car.category?.toLowerCase().includes(q) ||
        car.registrationNumber?.toLowerCase().includes(q)
      );
    });
  }, [cars, search, availabilityFilter]);

  const handleToggleAvailability = async (car) => {
    try {
      setBusyId(car._id);
      const updated = await toggleAdminCarAvailability(car._id, !car.isAvailable);
      setCars((prev) =>
        prev.map((item) => (item._id === car._id ? updated : item))
      );
      notify.success(
        `${car.brand} ${car.model} marked as ${
          updated.isAvailable ? "Available" : "Unavailable"
        }`
      );
    } catch (err) {
      notify.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (car) => {
    setDeleteTarget(car);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    try {
      setDeleting(true);
      setBusyId(deleteTarget._id);
      await deleteAdminCar(deleteTarget._id);
      setCars((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      notify.success("Car deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      notify.error(err);
    } finally {
      setDeleting(false);
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[var(--nex-text)] sm:text-2xl">
            Cars Management
          </h1>
          <p className="mt-0.5 text-xs text-[var(--nex-text-muted)]">
            Manage fleet vehicles, per-km rates, driver charges, and availability.
          </p>
        </div>

        <Link
          to="/admin/cars/new"
          className="inline-flex h-9 w-fit items-center justify-center gap-1.5 rounded-lg bg-[var(--nex-btn-bg)] px-3.5 text-xs font-bold text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
        >
          <FiPlus size={14} />
          Add New Car
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <FiSearch
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand, model, or reg. number..."
            className="h-9 w-full rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] pl-9 pr-3 text-xs text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {["all", "available", "unavailable"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setAvailabilityFilter(filter)}
              className={`h-8 rounded-lg px-3 text-xs font-bold capitalize transition-colors ${
                availabilityFilter === filter
                  ? "bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)]"
                  : "border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[50dvh] w-full items-center justify-center text-[var(--nex-text)]">
          <Loader size="medium" label="Loading vehicles" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {error}
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center text-xs text-[var(--nex-text-muted)]">
          No cars match your current filters.
        </div>
      ) : (
        <>
          {/* Mobile & Tablet Card Layout (< lg) */}
          <div className="space-y-3 lg:hidden">
            {filteredCars.map((car) => (
              <div
                key={car._id}
                className="rounded-2xl border border-[#082052]/10 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={car.images?.[0]?.url || "/placeholder-car.png"}
                    alt={`${car.brand} ${car.model}`}
                    className="h-16 w-20 shrink-0 rounded-xl border border-[#082052]/10 bg-[#F8F0E5] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#082052]">
                          {car.brand} {car.model}
                        </p>
                        <p className="mt-0.5 text-xs text-[#082052]/60">
                          {car.registrationNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === car._id}
                        onClick={() => handleToggleAvailability(car)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          car.isAvailable
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                        }`}
                      >
                        {busyId === car._id && <Loader size="small" label="" />}
                        <span>{car.isAvailable ? "Available" : "Unavailable"}</span>
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs text-[#082052]/75">
                      <span className="font-semibold text-[#082052]">
                        {car.category}
                      </span>{" "}
                      • {car.seatingCapacity} Seats • {car.fuelType}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#F8F0E5]/45 p-2.5 text-center">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#082052]/60">
                      One-Way
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#082052]">
                      {formatCurrency(car.pricing?.oneWayPerKm)}
                      <span className="font-normal text-[#082052]/60">/km</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#082052]/60">
                      Round-Trip
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#082052]">
                      {formatCurrency(car.pricing?.roundTripPerKm)}
                      <span className="font-normal text-[#082052]/60">/km</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#082052]/60">
                      Driver
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#082052]">
                      {formatCurrency(car.driverCharge ?? 0)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#082052]/10 pt-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      car.isPriceNegotiable
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    Negotiable: {car.isPriceNegotiable ? "Yes" : "No"}
                  </span>

                  <div className="inline-flex items-center gap-2">
                    <Link
                      to={`/admin/cars/${car._id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#082052]/15 px-3 py-1.5 text-xs font-bold text-[#082052] hover:bg-[#F8F0E5]"
                      aria-label={`Edit ${car.brand} ${car.model}`}
                    >
                      <FiEdit2 size={13} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === car._id}
                      onClick={() => handleDelete(car)}
                      className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                      aria-label={`Delete ${car.brand} ${car.model}`}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table Layout (>= lg, fits comfortably with no horizontal overflow) */}
          <div className="hidden overflow-hidden rounded-xl border border-[var(--nex-border)] bg-[var(--nex-surface)] lg:block">
            <table className="w-full table-auto text-left text-xs">
              <thead className="border-b border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--nex-text-muted)]">
                <tr>
                  <th className="px-3.5 py-3">Vehicle</th>
                  <th className="px-3.5 py-3">Type &amp; Specs</th>
                  <th className="px-3.5 py-3">Rates / km</th>
                  <th className="px-3.5 py-3">Driver</th>
                  <th className="px-3.5 py-3">Status</th>
                  <th className="px-3.5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--nex-border)]">
                {filteredCars.map((car) => (
                  <tr key={car._id} className="hover:bg-[var(--nex-hover-bg)]">
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={car.images?.[0]?.url || "/placeholder-car.png"}
                          alt={`${car.brand} ${car.model}`}
                          className="h-10 w-14 shrink-0 rounded-lg border border-[var(--nex-border)] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[var(--nex-text)]">
                            {car.brand} {car.model}
                          </p>
                          <p className="text-[11px] text-[var(--nex-text-muted)]">
                            {car.registrationNumber}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3.5 py-3 text-[var(--nex-text-muted)]">
                      <p className="font-semibold text-[var(--nex-text)]">
                        {car.category}
                      </p>
                      <p className="text-[11px]">
                        {car.seatingCapacity} Seats · {car.fuelType}
                      </p>
                    </td>

                    <td className="px-3.5 py-3">
                      <p className="font-semibold text-[var(--nex-text)]">
                        1W: {formatCurrency(car.pricing?.oneWayPerKm)}
                      </p>
                      <p className="text-[11px] text-[var(--nex-text-muted)]">
                        RT: {formatCurrency(car.pricing?.roundTripPerKm)}
                      </p>
                    </td>

                    <td className="px-3.5 py-3">
                      <p className="font-semibold text-[var(--nex-text)]">
                        {formatCurrency(car.driverCharge ?? 0)}
                      </p>
                      <span
                        className={`mt-0.5 inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          car.isPriceNegotiable
                            ? "bg-amber-100 text-amber-800"
                            : "text-[var(--nex-text-muted)]"
                        }`}
                      >
                        {car.isPriceNegotiable ? "Negotiable" : "Fixed"}
                      </span>
                    </td>

                    <td className="px-3.5 py-3">
                      <button
                        type="button"
                        disabled={busyId === car._id}
                        onClick={() => handleToggleAvailability(car)}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          car.isAvailable
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                        }`}
                      >
                        {busyId === car._id && <Loader size="small" label="" />}
                        <span>{car.isAvailable ? "Available" : "Unavailable"}</span>
                      </button>
                    </td>

                    <td className="px-3.5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/admin/cars/${car._id}/edit`}
                          className="rounded-lg border border-[var(--nex-border)] p-1.5 text-[var(--nex-text)] transition-colors hover:border-[#80AFFF]"
                          aria-label={`Edit ${car.brand} ${car.model}`}
                        >
                          <FiEdit2 size={14} />
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === car._id}
                          onClick={() => handleDelete(car)}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                          aria-label={`Delete ${car.brand} ${car.model}`}
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Car?"
        description={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.brand} ${deleteTarget.model} (${deleteTarget.registrationNumber})? This action cannot be undone.`
            : ""
        }
        cancelLabel="Cancel"
        confirmLabel="Delete Car"
        loadingLabel="Deleting..."
        variant="danger"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
