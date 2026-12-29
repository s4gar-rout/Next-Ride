import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import { FiArrowLeft, FiUpload } from "react-icons/fi";
import {
  createAdminCar,
  getAdminCarById,
  updateAdminCar,
} from "../../../services/admin.service";

const CATEGORIES = ["SUV", "Sedan", "Hatchback", "MUV", "Luxury"];
const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const TRANSMISSIONS = ["Manual", "Automatic"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function AdminCarForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [form, setForm] = useState({
    brand: "",
    model: "",
    category: "Sedan",
    registrationNumber: "",
    fuelType: "Diesel",
    transmission: "Manual",
    seatingCapacity: 4,
    oneWayPerKm: "",
    roundTripPerKm: "",
    driverCharge: "0",
    isPriceNegotiable: false,
    priceNegotiationMessage: "",
    description: "",
    features: "",
    isAvailable: true,
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    const loadCar = async () => {
      try {
        setLoading(true);
        const car = await getAdminCarById(id);
        if (!active || !car) return;
        setForm({
          brand: car.brand || "",
          model: car.model || "",
          category: car.category || "Sedan",
          registrationNumber: car.registrationNumber || "",
          fuelType: car.fuelType || "Diesel",
          transmission: car.transmission || "Manual",
          seatingCapacity: car.seatingCapacity ?? 4,
          oneWayPerKm: car.pricing?.oneWayPerKm ?? "",
          roundTripPerKm: car.pricing?.roundTripPerKm ?? "",
          driverCharge: String(car.driverCharge ?? 0),
          isPriceNegotiable: Boolean(car.isPriceNegotiable),
          priceNegotiationMessage: car.priceNegotiationMessage || "",
          description: car.description || "",
          features: Array.isArray(car.features) ? car.features.join(", ") : "",
          isAvailable: car.isAvailable ?? true,
        });
        setExistingImages(car.images || []);
      } catch (err) {
        notify.error(err);
        navigate("/admin/cars", { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCar();
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    const valid = [];
    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        notify.error(`${file.name}: Only JPEG, PNG, and WebP images are allowed.`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        notify.error(`${file.name}: Image must be 5MB or smaller.`);
        continue;
      }
      valid.push(file);
    }
    setSelectedFiles(valid.slice(0, 5));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.oneWayPerKm === "" && form.roundTripPerKm === "") {
      notify.error("Please provide at least one pricing rate (One-Way or Round-Trip).");
      return;
    }

    const driverChargeNum = Number(form.driverCharge);
    if (!Number.isFinite(driverChargeNum) || driverChargeNum < 0) {
      notify.error("Driver charge must be a valid non-negative number.");
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append("brand", form.brand.trim());
      fd.append("model", form.model.trim());
      fd.append("category", form.category);
      fd.append("registrationNumber", form.registrationNumber.trim().toUpperCase());
      fd.append("fuelType", form.fuelType);
      fd.append("transmission", form.transmission);
      fd.append("seatingCapacity", String(form.seatingCapacity));
      if (form.oneWayPerKm !== "") fd.append("pricing.oneWayPerKm", String(form.oneWayPerKm));
      if (form.roundTripPerKm !== "") fd.append("pricing.roundTripPerKm", String(form.roundTripPerKm));
      fd.append("driverCharge", String(driverChargeNum));
      fd.append("isPriceNegotiable", String(form.isPriceNegotiable));
      fd.append("priceNegotiationMessage", form.priceNegotiationMessage.trim());
      fd.append("description", form.description.trim());
      fd.append("features", form.features);
      fd.append("isAvailable", String(form.isAvailable));

      for (const file of selectedFiles) {
        fd.append("images", file);
      }

      if (isEdit) {
        await updateAdminCar(id, fd);
        notify.success("Car updated successfully.");
      } else {
        await createAdminCar(fd);
        notify.success("Car added successfully.");
      }
      navigate("/admin/cars");
    } catch (err) {
      notify.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70dvh] w-full items-center justify-center text-[#082052]">
        <Loader size="medium" label="Loading vehicle details" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/admin/cars"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#082052]/70 hover:text-[#082052]"
          >
            <FiArrowLeft size={14} />
            Back to Cars
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-[#082052]">
            {isEdit ? "Edit Car" : "Add New Car"}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#082052]/10 bg-white p-6 shadow-xs"
      >
        {/* Basic Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Brand *
            </label>
            <input
              type="text"
              required
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              placeholder="e.g., Toyota"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Model *
            </label>
            <input
              type="text"
              required
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              placeholder="e.g., Innova Crysta"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Vehicle Type *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Registration Number *
            </label>
            <input
              type="text"
              required
              value={form.registrationNumber}
              onChange={(e) =>
                setForm({ ...form, registrationNumber: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm uppercase outline-none focus:border-[#082052]"
              placeholder="e.g., GJ01AB1234"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Fuel Type *
            </label>
            <select
              value={form.fuelType}
              onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
            >
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Transmission
            </label>
            <select
              value={form.transmission}
              onChange={(e) => setForm({ ...form, transmission: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
            >
              {TRANSMISSIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Seating Capacity *
            </label>
            <input
              type="number"
              min={1}
              required
              value={form.seatingCapacity}
              onChange={(e) =>
                setForm({ ...form, seatingCapacity: Number(e.target.value) })
              }
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
            />
          </div>

          <div className="flex items-center gap-3 pt-6">
            <input
              id="isAvailable"
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="h-4 w-4 accent-[#082052]"
            />
            <label htmlFor="isAvailable" className="text-sm font-semibold text-[#082052]">
              Car is Available for Booking
            </label>
          </div>
        </div>

        {/* Pricing */}
        <div className="border-t border-[#082052]/10 pt-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#082052]/70">
            Journey Pricing & Driver Charge
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#082052]">
                One-Way Price / km (₹)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.oneWayPerKm}
                onChange={(e) => setForm({ ...form, oneWayPerKm: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#082052]">
                Round-Trip Price / km (₹)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.roundTripPerKm}
                onChange={(e) => setForm({ ...form, roundTripPerKm: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#082052]">
                Car-wise Driver Charge (₹ per booking) *
              </label>
              <input
                type="number"
                min={0}
                step="1"
                required
                value={form.driverCharge}
                onChange={(e) => setForm({ ...form, driverCharge: e.target.value })}
                className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              />
            </div>
          </div>
        </div>

        {/* Negotiable Pricing */}
        <div className="border-t border-[#082052]/10 pt-5 space-y-3">
          <div className="flex items-center gap-3">
            <input
              id="isPriceNegotiable"
              type="checkbox"
              checked={form.isPriceNegotiable}
              onChange={(e) =>
                setForm({ ...form, isPriceNegotiable: e.target.checked })
              }
              className="h-4 w-4 accent-[#082052]"
            />
            <label htmlFor="isPriceNegotiable" className="text-sm font-semibold text-[#082052]">
              Enable Negotiable Pricing Message
            </label>
          </div>

          {form.isPriceNegotiable && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#082052]">
                Negotiation Message (shown on website)
              </label>
              <input
                type="text"
                maxLength={300}
                value={form.priceNegotiationMessage}
                onChange={(e) =>
                  setForm({ ...form, priceNegotiationMessage: e.target.value })
                }
                placeholder="e.g., Price negotiable for multi-day outstation trips"
                className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              />
            </div>
          )}
        </div>

        {/* Description & Features */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#082052]/10 pt-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#082052]/15 p-3 text-sm outline-none focus:border-[#082052]"
              placeholder="Optional vehicle description..."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082052]">
              Features (comma-separated)
            </label>
            <input
              type="text"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#082052]/15 px-3 text-sm outline-none focus:border-[#082052]"
              placeholder="AC, Music System, GPS, USB Charging"
            />
          </div>
        </div>

        {/* Images */}
        <div className="border-t border-[#082052]/10 pt-5">
          <label className="mb-2 block text-xs font-bold text-[#082052]">
            Car Images (JPEG, PNG, WebP • Max 5MB each)
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#082052]/30 bg-[#F8F0E5]/30 px-4 py-6 text-xs font-semibold text-[#082052] hover:bg-[#F8F0E5]/60">
            <FiUpload size={16} />
            <span>
              {selectedFiles.length > 0
                ? `${selectedFiles.length} file(s) selected`
                : "Click to upload car images"}
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {existingImages.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {existingImages.map((img) => (
                <img
                  key={img.fileId}
                  src={img.url}
                  alt="Existing car"
                  className="h-16 w-24 rounded-lg border border-[#082052]/10 object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-[#082052]/10 pt-5">
          <Link
            to="/admin/cars"
            className="rounded-xl border border-[#082052]/15 px-5 py-2.5 text-xs font-bold text-[#082052] hover:bg-[#F8F0E5]/50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F8F0E5] px-6 py-2.5 text-xs font-extrabold text-[#082052] ring-1 ring-[#082052]/15 transition-colors hover:bg-[#082052] hover:text-white disabled:opacity-50"
          >
            {submitting && <Loader size="small" label="" />}
            <span>{submitting ? "Saving..." : isEdit ? "Update Car" : "Create Car"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
