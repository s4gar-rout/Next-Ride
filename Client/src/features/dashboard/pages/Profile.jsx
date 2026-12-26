import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiLock,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";
import { updateUserProfile } from "../../../services/auth.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";

export default function Profile() {
  const { user, refreshUser, setAuthenticatedUser } = useAuth();

  const [form, setForm] = useState({
    name: null,
    phone: null,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [profileFetched, setProfileFetched] = useState(
    Boolean(user?.createdAt)
  );
  const [saving, setSaving] = useState(false);

  const savingRef = useRef(false);

  const nameValue = form.name ?? (user?.name || "");
  const phoneValue = form.phone ?? (user?.phone || "");
  const loadingProfile = !user?.createdAt && !profileFetched;

  useEffect(() => {
    if (user?.createdAt) return;

    let active = true;

    refreshUser()
      .catch(() => {
        // AuthContext handles 401/403; keep existing user state if transient error
      })
      .finally(() => {
        if (active) {
          setProfileFetched(true);
        }
      });

    return () => {
      active = false;
    };
  }, [user?.createdAt, refreshUser]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
    setSuccessMessage("");
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = nameValue.trim();
    const trimmedPhone = phoneValue.trim();

    if (!trimmedName) {
      nextErrors.name = "Full name is required.";
    } else if (trimmedName.length < 2 || trimmedName.length > 50) {
      nextErrors.name = "Full name must be between 2 and 50 characters.";
    }

    if (!trimmedPhone) {
      nextErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const hasChanges =
    nameValue.trim() !== (user?.name || "").trim() ||
    phoneValue.trim() !== (user?.phone || "").trim();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (savingRef.current) return;

    setApiError("");
    setSuccessMessage("");

    if (!validate()) {
      return;
    }

    if (!hasChanges) {
      setSuccessMessage("Your profile is already up to date.");
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      const updatedUser = await updateUserProfile({
        name: nameValue.trim(),
        phone: phoneValue.trim(),
      });

      if (updatedUser) {
        setAuthenticatedUser(updatedUser);
      }

      setForm({ name: null, phone: null });
      setSuccessMessage("Your profile details have been updated.");
      toast.success("Profile updated successfully.");
    } catch (error) {
      const fieldErrors = error.response?.data?.errors;

      if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
        const mapped = {};
        fieldErrors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        if (Object.keys(mapped).length > 0) {
          setErrors((previous) => ({ ...previous, ...mapped }));
        }
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to update your profile. Please try again.";
      setApiError(message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-white/15 bg-[#06132F] px-4 pl-11 text-sm font-medium text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#80AFFF] focus:ring-2 focus:ring-[#80AFFF]/20";

  const readonlyClass =
    "mt-2 flex h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-[#06132F]/60 px-4 text-sm font-medium text-white/75";

  const memberSince = user?.createdAt
    ? formatDisplayDate(user.createdAt)
    : "—";

  return (
    <main className="min-h-screen bg-[#06132F] pb-20 pt-28 text-[#F8F0E5]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-[#80AFFF]">
              NEXTRIDE · CUSTOMER PORTAL
            </p>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              My Profile
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Manage your personal contact details for seamless chauffeur
              coordination.
            </p>
          </div>

          <Link
            to="/my-bookings"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-xs font-bold tracking-wide text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-[#80AFFF]"
          >
            MY BOOKINGS
            <FiArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[0.9fr_1.4fr]">
          {/* Account Summary Card */}
          <aside className="rounded-2xl border border-white/12 bg-[#082052] p-6 shadow-xl shadow-black/20">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F8F0E5] text-xl font-extrabold text-[#082052]">
                {(user?.name || user?.email || "U").trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-white">
                  {user?.name || "NEXTRIDE Customer"}
                </h2>
                <p className="truncate text-xs text-white/60">{user?.email}</p>
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-white/12 pt-5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-white/60">
                  <FiCalendar size={14} className="text-[#80AFFF]" />
                  Member Since
                </span>
                {loadingProfile ? (
                  <span className="h-4 w-24 animate-pulse rounded bg-white/15" />
                ) : (
                  <span className="font-semibold text-[#F8F0E5]">
                    {memberSince}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-white/60">
                  <FiPhone size={14} className="text-[#80AFFF]" />
                  Contact Number
                </span>
                <span className="font-semibold text-white">
                  {user?.phone || "—"}
                </span>
              </div>
            </div>
          </aside>

          {/* Edit Profile Form */}
          <section className="rounded-2xl border border-white/12 bg-[#082052] p-6 shadow-xl shadow-black/20 sm:p-8">
            <h2 className="text-lg font-bold text-white">Account Details</h2>
            <p className="mt-1 text-xs text-white/60">
              Your email address is locked to your account. You can update your
              name and mobile number anytime.
            </p>

            {apiError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-200"
              >
                <FiAlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200"
              >
                <FiCheckCircle size={16} className="mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="text-xs font-semibold text-[#F8F0E5]/90"
                >
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={nameValue}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1.5 text-xs font-medium text-red-300" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email Address (Read-only) */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="email-readonly"
                    className="text-xs font-semibold text-[#F8F0E5]/90"
                  >
                    Email Address
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/50">
                    <FiLock size={11} />
                    Read-only
                  </span>
                </div>
                <div id="email-readonly" className={readonlyClass}>
                  <FiMail className="shrink-0 text-[#80AFFF]/70" />
                  <span className="truncate">{user?.email || "—"}</span>
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phone"
                  className="text-xs font-semibold text-[#F8F0E5]/90"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <FiPhone className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[#80AFFF]" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phoneValue}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={inputClass}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1.5 text-xs font-medium text-red-300" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#F8F0E5] px-6 text-xs font-extrabold tracking-wide text-[#082052] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {saving ? "SAVING CHANGES..." : "SAVE CHANGES"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
