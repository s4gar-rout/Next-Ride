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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#082052] sm:text-3xl">
            Cars Management
          </h1>
          <p className="mt-1 text-sm text-[#082052]/65">
            Manage fleet vehicles, per-km rates, car-wise driver charges, and negotiable pricing.
          </p>
        </div>

        <Link
          to="/admin/cars/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F8F0E5] px-4 py-2.5 text-xs font-extrabold text-[#082052] ring-1 ring-[#082052]/15 transition-colors hover:bg-[#082052] hover:text-white"
        >
          <FiPlus size={15} />
          Add New Car
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#082052]/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <FiSearch
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#082052]/45"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand, model, or reg. number..."
            className="h-10 w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/30 pl-10 pr-3 text-sm text-[#082052] outline-none focus:border-[#082052]"
          />
        </div>

        <div className="flex items-center gap-2">
          {["all", "available", "unavailable"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setAvailabilityFilter(filter)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition-colors ${
                availabilityFilter === filter
                  ? "bg-[#082052] text-white"
                  : "bg-[#F8F0E5]/60 text-[#082052] hover:bg-[#F8F0E5]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[70dvh] w-full items-center justify-center text-[#082052]">
          <Loader size="medium" label="Loading vehicles" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="rounded-2xl border border-[#082052]/10 bg-white p-10 text-center text-sm text-[#082052]/65">
          No cars match your current filters.
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="space-y-3 md:hidden">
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

          {/* Desktop Table Layout */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#082052]/10 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-[#082052]/10 bg-[#F8F0E5]/50 text-xs font-bold uppercase tracking-wider text-[#082052]/70">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">Vehicle</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Type &amp; Seats</th>
                    <th className="whitespace-nowrap px-5 py-3.5">One-Way / km</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Round-Trip / km</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Driver Charge</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Negotiable</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#082052]/10">
                  {filteredCars.map((car) => (
                    <tr key={car._id} className="hover:bg-[#F8F0E5]/20">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={car.images?.[0]?.url || "/placeholder-car.png"}
                            alt={`${car.brand} ${car.model}`}
                            className="h-12 w-16 shrink-0 rounded-lg border border-[#082052]/10 bg-[#F8F0E5] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="whitespace-nowrap font-bold text-[#082052]">
                              {car.brand} {car.model}
                            </p>
                            <p className="whitespace-nowrap text-xs text-[#082052]/60">
                              {car.registrationNumber}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#082052]/80">
                        <p className="font-semibold text-[#082052]">{car.category}</p>
                        <p>{car.seatingCapacity} Seats • {car.fuelType}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-[#082052]">
                        {formatCurrency(car.pricing?.oneWayPerKm)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-[#082052]">
                        {formatCurrency(car.pricing?.roundTripPerKm)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-[#082052]">
                        {formatCurrency(car.driverCharge ?? 0)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            car.isPriceNegotiable
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {car.isPriceNegotiable ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          disabled={busyId === car._id}
                          onClick={() => handleToggleAvailability(car)}
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                            car.isAvailable
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                          }`}
                        >
                          {busyId === car._id && <Loader size="small" label="" />}
                          <span>{car.isAvailable ? "Available" : "Unavailable"}</span>
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/cars/${car._id}/edit`}
                            className="rounded-lg border border-[#082052]/15 p-2 text-[#082052] hover:bg-[#F8F0E5]"
                            aria-label={`Edit ${car.brand} ${car.model}`}
                          >
                            <FiEdit2 size={14} />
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
