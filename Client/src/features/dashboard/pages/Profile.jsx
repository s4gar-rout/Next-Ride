import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import notify from "../../../lib/notify";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiCamera,
  FiCheckCircle,
  FiChevronDown,
  FiEye,
  FiEyeOff,
  FiLock,
  FiLogOut,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";

import useAuth from "../../../hooks/useAuth";
import Loader from "../../../components/Loader";
import UserAvatar from "../../../components/UserAvatar";
import {
  changeUserPassword,
  updateUserProfile,
} from "../../../services/auth.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";

export default function Profile() {
  const navigate = useNavigate();
  const { user, refreshUser, setAuthenticatedUser, logout } = useAuth();

  // Collapsed by default; only one accordion open at a time ("account" | "password" | null)
  const [openSection, setOpenSection] = useState(null);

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
  const fileInputRef = useRef(null);
  const avatarUploadingRef = useRef(false);
  const passwordSavingRef = useRef(false);
  const loggingOutRef = useRef(false);
  const previewUrlRef = useRef("");

  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarSuccess, setAvatarSuccess] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordApiError, setPasswordApiError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [loggingOut, setLoggingOut] = useState(false);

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

  // Clean up any temporary object URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const toggleSection = (key) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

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
      notify.success("Profile updated successfully.");
    } catch (error) {
      const fieldErrors = error.fieldErrors || {};
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((previous) => ({ ...previous, ...fieldErrors }));
      } else {
        setApiError(
          error.message || "Unable to update your profile. Please try again."
        );
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || avatarUploadingRef.current) return;

    setAvatarError("");
    setAvatarSuccess("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Profile photo must be 5MB or smaller.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = objectUrl;
    setAvatarPreview(objectUrl);

    avatarUploadingRef.current = true;
    setAvatarUploading(true);

    try {
      const formData = new FormData();
      formData.append("profileImage", file);

      const updatedUser = await updateUserProfile(formData);
      if (updatedUser) {
        setAuthenticatedUser(updatedUser);
      }
      setAvatarSuccess("Profile photo updated.");
      notify.success("Profile photo updated.");
    } catch (error) {
      setAvatarError(
        error?.message || "Unable to upload profile photo. Please try again."
      );
    } finally {
      avatarUploadingRef.current = false;
      setAvatarUploading(false);
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = "";
      }
      setAvatarPreview("");
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: "" }));
    setPasswordApiError("");
    setPasswordSuccess("");
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (passwordSavingRef.current) return;

    const { currentPassword, newPassword, confirmPassword } = passwordForm;
    const nextErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = "Current password is required.";
    }
    if (!newPassword) {
      nextErrors.newPassword = "New password is required.";
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = "New password must be at least 8 characters.";
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      nextErrors.newPassword = "Password cannot exceed 72 bytes.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors);
      setPasswordApiError("");
      setPasswordSuccess("");
      return;
    }

    passwordSavingRef.current = true;
    setPasswordSaving(true);
    setPasswordApiError("");
    setPasswordSuccess("");

    try {
      await changeUserPassword({
        currentPassword,
        newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordSuccess("Your password has been updated.");
      notify.success("Password updated successfully.");
    } catch (error) {
      const fieldErrors = error?.fieldErrors || {};
      if (Object.keys(fieldErrors).length > 0) {
        setPasswordErrors((prev) => ({ ...prev, ...fieldErrors }));
      } else {
        setPasswordApiError(
          error?.message || "Unable to update password. Please try again."
        );
      }
    } finally {
      passwordSavingRef.current = false;
      setPasswordSaving(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOutRef.current) return;

    loggingOutRef.current = true;
    setLoggingOut(true);

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      notify.error(
        error?.message || "Unable to log out right now. Please try again."
      );
    } finally {
      loggingOutRef.current = false;
      setLoggingOut(false);
    }
  };

  const getInputClass = (hasError) =>
    `mt-2 h-11 w-full rounded-xl border bg-[var(--nex-input-bg)] px-4 pl-11 text-sm font-medium text-[var(--nex-text)] outline-none transition-colors focus:ring-2 ${
      hasError
        ? "border-red-400/80 placeholder:text-red-400 focus:border-red-300 focus:ring-red-400/20"
        : "border-[var(--nex-input-border)] placeholder:text-[var(--nex-text-muted)] focus:border-[var(--nex-focus-ring)] focus:ring-[#80AFFF]/20"
    }`;

  const readonlyClass =
    "mt-2 flex h-11 w-full items-center gap-3 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)]/60 px-4 text-sm font-medium text-[var(--nex-text-muted)]";

  const memberSince = user?.createdAt
    ? formatDisplayDate(user.createdAt)
    : "—";

  const isAccountOpen = openSection === "account";
  const isPasswordOpen = openSection === "password";

  return (
    <main className="min-h-screen bg-transparent pb-12 pt-5 text-[var(--nex-text)] sm:pb-16 sm:pt-8 lg:pt-10">
      <div className="mx-auto max-w-3xl space-y-4 px-4 sm:space-y-5 sm:px-6 lg:px-8">
        {/* 1. Profile Summary Card */}
        <section className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-[var(--nex-shadow)] sm:p-6">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <UserAvatar
                user={user}
                previewUrl={avatarPreview}
                className="h-16 w-16 border border-[var(--nex-border)] text-xl"
              />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text)] shadow-sm transition-colors hover:border-[#80AFFF] hover:text-[var(--nex-focus-ring)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nex-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {avatarUploading ? (
                  <Loader size="small" label="" />
                ) : (
                  <FiCamera size={13} />
                )}
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-bold text-[var(--nex-text)] sm:text-xl">
                {user?.name || "NEXTRIDE Customer"}
              </h1>
              <p className="truncate text-xs text-[var(--nex-text-muted)]">
                {user?.email || "—"}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#2868C7] transition-opacity hover:opacity-80 disabled:opacity-50 dark:text-[#80AFFF]"
              >
                {avatarUploading ? "Uploading photo..." : "Change Profile Photo"}
              </button>
            </div>
          </div>

          {avatarError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nex-badge-danger-text)]"
            >
              {avatarError}
            </p>
          )}

          {avatarSuccess && !avatarError && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] px-3.5 py-2 text-xs font-medium text-[var(--nex-badge-success-text)]"
            >
              {avatarSuccess}
            </p>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--nex-border)] pt-4 text-xs sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <span className="flex items-center gap-2 text-[var(--nex-text-muted)]">
                <FiCalendar size={14} className="shrink-0 text-[var(--nex-focus-ring)]" />
                Member Since
              </span>
              {loadingProfile ? (
                <span className="h-4 w-24 animate-pulse rounded bg-[var(--nex-border)]" />
              ) : (
                <span className="font-semibold text-[var(--nex-text)]">
                  {memberSince}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="flex items-center gap-2 text-[var(--nex-text-muted)]">
                <FiPhone size={14} className="shrink-0 text-[var(--nex-focus-ring)]" />
                Contact
              </span>
              <span className="font-semibold text-[var(--nex-text)]">
                {user?.phone || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* 2. Collapsible Accordion Sections */}
        <div className="space-y-3">
          {/* A. Account Details */}
          <section className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] shadow-[var(--nex-shadow)]">
            <button
              type="button"
              id="profile-account-trigger"
              aria-expanded={isAccountOpen}
              aria-controls="profile-account-panel"
              onClick={() => toggleSection("account")}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--nex-focus-ring)] sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[#2868C7] dark:text-[#80AFFF]">
                  <FiUser size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nex-text)]">
                    Account Details
                  </p>
                  <p className="truncate text-xs text-[var(--nex-text-muted)]">
                    Update your name and mobile number
                  </p>
                </div>
              </div>

              <FiChevronDown
                size={18}
                className={`shrink-0 text-[var(--nex-text-muted)] transition-transform duration-300 ${
                  isAccountOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              id="profile-account-panel"
              role="region"
              aria-labelledby="profile-account-trigger"
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isAccountOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-[var(--nex-border)] px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                  {apiError && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-danger-text)]"
                    >
                      <FiAlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  {successMessage && (
                    <div
                      role="status"
                      className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-success-text)]"
                    >
                      <FiCheckCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{successMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-xs font-semibold text-[var(--nex-text)]"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <FiUser className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                        <input
                          id="name"
                          name="name"
                          type="text"
                          value={nameValue}
                          onChange={handleChange}
                          placeholder={errors.name || "Enter your full name"}
                          title={errors.name || undefined}
                          aria-invalid={Boolean(errors.name)}
                          className={getInputClass(errors.name)}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="email-readonly"
                          className="text-xs font-semibold text-[var(--nex-text)]"
                        >
                          Email Address
                        </label>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--nex-text-muted)]">
                          <FiLock size={11} />
                          Read-only
                        </span>
                      </div>
                      <div id="email-readonly" className={readonlyClass}>
                        <FiMail className="shrink-0 text-[var(--nex-focus-ring)]/70" />
                        <span className="truncate">{user?.email || "—"}</span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="text-xs font-semibold text-[var(--nex-text)]"
                      >
                        Phone Number
                      </label>
                      <div className="relative">
                        <FiPhone className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={phoneValue}
                          onChange={handleChange}
                          placeholder={errors.phone || "10-digit mobile number"}
                          title={errors.phone || undefined}
                          aria-invalid={Boolean(errors.phone)}
                          className={getInputClass(errors.phone)}
                        />
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={saving || !hasChanges}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {saving && <Loader size="small" label="" />}
                        <span>{saving ? "SAVING CHANGES..." : "SAVE CHANGES"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* B. Change Password */}
          <section className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] shadow-[var(--nex-shadow)]">
            <button
              type="button"
              id="profile-password-trigger"
              aria-expanded={isPasswordOpen}
              aria-controls="profile-password-panel"
              onClick={() => toggleSection("password")}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--nex-focus-ring)] sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[#2868C7] dark:text-[#80AFFF]">
                  <FiLock size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nex-text)]">
                    Change Password
                  </p>
                  <p className="truncate text-xs text-[var(--nex-text-muted)]">
                    Update your account password securely
                  </p>
                </div>
              </div>

              <FiChevronDown
                size={18}
                className={`shrink-0 text-[var(--nex-text-muted)] transition-transform duration-300 ${
                  isPasswordOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              id="profile-password-panel"
              role="region"
              aria-labelledby="profile-password-trigger"
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isPasswordOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-[var(--nex-border)] px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                  {passwordApiError && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-danger-text)]"
                    >
                      <FiAlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{passwordApiError}</span>
                    </div>
                  )}

                  {passwordSuccess && (
                    <div
                      role="status"
                      className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] px-4 py-3 text-xs font-medium text-[var(--nex-badge-success-text)]"
                    >
                      <FiCheckCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{passwordSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="currentPassword"
                        className="text-xs font-semibold text-[var(--nex-text)]"
                      >
                        Current Password
                      </label>
                      <div className="relative">
                        <FiLock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                        <input
                          id="currentPassword"
                          name="currentPassword"
                          type={showPasswords.current ? "text" : "password"}
                          autoComplete="current-password"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          placeholder={
                            passwordErrors.currentPassword ||
                            "Enter current password"
                          }
                          title={passwordErrors.currentPassword || undefined}
                          aria-invalid={Boolean(passwordErrors.currentPassword)}
                          className={`${getInputClass(passwordErrors.currentPassword)} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((p) => ({ ...p, current: !p.current }))
                          }
                          aria-label={
                            showPasswords.current
                              ? "Hide current password"
                              : "Show current password"
                          }
                          className="absolute right-3 top-1/2 mt-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)]"
                        >
                          {showPasswords.current ? (
                            <FiEyeOff size={16} />
                          ) : (
                            <FiEye size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="newPassword"
                        className="text-xs font-semibold text-[var(--nex-text)]"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <FiLock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                        <input
                          id="newPassword"
                          name="newPassword"
                          type={showPasswords.next ? "text" : "password"}
                          autoComplete="new-password"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          placeholder={
                            passwordErrors.newPassword || "Minimum 8 characters"
                          }
                          title={passwordErrors.newPassword || undefined}
                          aria-invalid={Boolean(passwordErrors.newPassword)}
                          className={`${getInputClass(passwordErrors.newPassword)} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((p) => ({ ...p, next: !p.next }))
                          }
                          aria-label={
                            showPasswords.next
                              ? "Hide new password"
                              : "Show new password"
                          }
                          className="absolute right-3 top-1/2 mt-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)]"
                        >
                          {showPasswords.next ? (
                            <FiEyeOff size={16} />
                          ) : (
                            <FiEye size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="text-xs font-semibold text-[var(--nex-text)]"
                      >
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <FiLock className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-[var(--nex-focus-ring)]" />
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showPasswords.confirm ? "text" : "password"}
                          autoComplete="new-password"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          placeholder={
                            passwordErrors.confirmPassword ||
                            "Re-enter new password"
                          }
                          title={passwordErrors.confirmPassword || undefined}
                          aria-invalid={Boolean(passwordErrors.confirmPassword)}
                          className={`${getInputClass(passwordErrors.confirmPassword)} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))
                          }
                          aria-label={
                            showPasswords.confirm
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="absolute right-3 top-1/2 mt-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)]"
                        >
                          {showPasswords.confirm ? (
                            <FiEyeOff size={16} />
                          ) : (
                            <FiEye size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={passwordSaving}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wide text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {passwordSaving && <Loader size="small" label="" />}
                        <span>
                          {passwordSaving
                            ? "UPDATING PASSWORD..."
                            : "UPDATE PASSWORD"}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* C. My Bookings Link */}
          <Link
            to="/my-bookings"
            className="flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] px-5 py-3.5 shadow-[var(--nex-shadow)] transition-colors hover:border-[#80AFFF]/60 hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[#2868C7] dark:text-[#80AFFF]">
                <FiCalendar size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--nex-text)]">
                  My Bookings
                </p>
                <p className="truncate text-xs text-[var(--nex-text-muted)]">
                  View and manage your chauffeur-driven trips
                </p>
              </div>
            </div>

            <FiArrowRight
              size={18}
              className="shrink-0 text-[var(--nex-text-muted)]"
            />
          </Link>
        </div>

        {/* 3. Logout Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 px-6 text-xs font-extrabold tracking-wider text-red-600 transition-colors hover:bg-red-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-400/25 dark:bg-red-500/12 dark:text-red-300 dark:hover:bg-red-500/20"
          >
            {loggingOut ? (
              <Loader size="small" label="" />
            ) : (
              <FiLogOut size={16} className="shrink-0" />
            )}
            <span>{loggingOut ? "LOGGING OUT..." : "LOGOUT"}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
