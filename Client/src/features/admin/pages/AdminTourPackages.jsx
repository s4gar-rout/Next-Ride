import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import {
  createAdminTourPackage,
  deleteAdminTourPackage,
  getAdminCars,
  getAdminTourPackages,
  updateAdminTourPackage,
} from "../../../services/admin.service";

const emptyForm = {
  packageName: "",
  destination: "",
  duration: "",
  description: "",
  isActive: true,
  availableCars: [],
};

export default function AdminTourPackages() {
  const [packages, setPackages] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [pkgData, carData] = await Promise.all([
        getAdminTourPackages(),
        getAdminCars({ limit: 100 }),
      ]);
      setPackages(pkgData?.packages || pkgData || []);
      setCars(carData?.cars || []);
    } catch (err) {
      setError(err.message || "Failed to load tour packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      availableCars: cars[0] ? [{ car: cars[0]._id, packagePrice: 8500 }] : [],
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingId(pkg._id);
    setForm({
      packageName: pkg.packageName || "",
      destination: pkg.destination || "",
      duration: pkg.duration || "",
      description: pkg.description || "",
      isActive: pkg.isActive ?? true,
      availableCars: (pkg.availableCars || []).map((item) => ({
        car: item.car?._id || item.car,
        packagePrice: item.packagePrice ?? 0,
      })),
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleCarRowChange = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.availableCars];
      next[index] = {
        ...next[index],
        [field]: field === "packagePrice" ? Number(value) : value,
      };
      return { ...prev, availableCars: next };
    });
  };

  const addCarRow = () => {
    if (!cars.length) return;
    setForm((prev) => ({
      ...prev,
      availableCars: [
        ...prev.availableCars,
        { car: cars[0]._id, packagePrice: 8500 },
      ],
    }));
  };

  const removeCarRow = (index) => {
    setForm((prev) => ({
      ...prev,
      availableCars: prev.availableCars.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId && !imageFile) {
      toast.error("Tour package image is required.");
      return;
    }
    if (form.availableCars.length === 0) {
      toast.error("Assign at least one car to this tour package.");
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append("packageName", form.packageName.trim());
      fd.append("destination", form.destination.trim());
      fd.append("duration", form.duration.trim());
      fd.append("description", form.description.trim());
      fd.append("isActive", String(form.isActive));
      fd.append("availableCars", JSON.stringify(form.availableCars));
      if (imageFile) fd.append("image", imageFile);

      if (editingId) {
        await updateAdminTourPackage(editingId, fd);
        toast.success("Tour package updated.");
      } else {
        await createAdminTourPackage(fd);
        toast.success("Tour package created.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to save tour package.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete "${pkg.packageName}"?`)) return;
    try {
      await deleteAdminTourPackage(pkg._id);
      setPackages((prev) => prev.filter((item) => item._id !== pkg._id));
      toast.success("Tour package deleted.");
    } catch (err) {
      toast.error(err.message || "Failed to delete tour package.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#082052] sm:text-3xl">
            Tour Packages
          </h1>
          <p className="mt-1 text-sm text-[#082052]/65">
            Manage outstation tour destinations, itineraries, durations, and car pricing.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F8F0E5] px-4 py-2.5 text-xs font-extrabold text-[#082052] ring-1 ring-[#082052]/15 hover:bg-[#082052] hover:text-white"
        >
          <FiPlus size={15} />
          Add Tour Package
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#082052]/20 border-t-[#082052]" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-[#082052]/10 bg-white p-10 text-center text-sm text-[#082052]/65">
          No tour packages found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#082052]/10 bg-white shadow-xs"
            >
              <img
                src={pkg.image?.url || "/placeholder-car.png"}
                alt={pkg.packageName}
                className="h-40 w-full object-cover bg-[#F8F0E5]"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#082052]">
                    {pkg.packageName}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      pkg.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {pkg.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#082052]/80">
                  {pkg.destination} • {pkg.duration}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-[#082052]/65">
                  {pkg.description}
                </p>
                <p className="mt-2 text-xs font-semibold text-[#082052]">
                  {pkg.availableCars?.length || 0} car(s) assigned
                </p>

                <div className="mt-auto flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="rounded-lg border border-[#082052]/15 p-2 text-[#082052] hover:bg-[#F8F0E5]"
                    aria-label={`Edit ${pkg.packageName}`}
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${pkg.packageName}`}
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#082052]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#082052]">
                {editingId ? "Edit Tour Package" : "Add Tour Package"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#082052]/60 hover:bg-[#F8F0E5]"
              >
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#082052]">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.packageName}
                  onChange={(e) =>
                    setForm({ ...form, packageName: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#082052]">
                    Destination *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) =>
                      setForm({ ...form, destination: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#082052]">
                    Duration *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    placeholder="e.g., 2 Days / 1 Night"
                    className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#082052]">
                  Itinerary & Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#082052]/15 p-3 text-sm outline-none focus:border-[#082052]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-bold text-[#082052]">
                    Assigned Cars & Pricing *
                  </label>
                  <button
                    type="button"
                    onClick={addCarRow}
                    className="text-xs font-bold text-[#082052] hover:underline"
                  >
                    + Add Car
                  </button>
                </div>
                <div className="space-y-2">
                  {form.availableCars.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={row.car}
                        onChange={(e) =>
                          handleCarRowChange(idx, "car", e.target.value)
                        }
                        className="h-9 flex-1 rounded-xl border border-[#082052]/15 px-2 text-xs outline-none"
                      >
                        {cars.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.brand} {c.model} ({c.registrationNumber})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        required
                        value={row.packagePrice}
                        onChange={(e) =>
                          handleCarRowChange(idx, "packagePrice", e.target.value)
                        }
                        placeholder="Price ₹"
                        className="h-9 w-28 rounded-xl border border-[#082052]/15 px-2 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeCarRow(idx)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <FiX size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#082052]">
                  Package Image {editingId ? "(optional)" : "*"}
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="tourPkgActive"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#082052]"
                />
                <label
                  htmlFor="tourPkgActive"
                  className="text-xs font-bold text-[#082052]"
                >
                  Package is Active
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#082052]/15 px-4 py-2 text-xs font-bold text-[#082052]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#F8F0E5] px-5 py-2 text-xs font-extrabold text-[#082052] ring-1 ring-[#082052]/15 hover:bg-[#082052] hover:text-white disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
