import { useEffect, useRef, useState } from "react";
import {
  FiCamera,
  FiChevronDown,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import Loader from "../../../components/Loader";
import UserAvatar from "../../../components/UserAvatar";
import useAuth from "../../../hooks/useAuth";
import notify from "../../../lib/notify";
import {
  changeUserPassword,
  updateUserProfile,
} from "../../../services/auth.service";

export default function AdminProfile() {
  const { user, refreshUser, setAuthenticatedUser } = useAuth();

  const [openSection, setOpenSection] = useState("account");

  const [form, setForm] = useState({ name: null, phone: null });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");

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

  const savingRef = useRef(false);
  const passwordSavingRef = useRef(false);
  const avatarUploadingRef = useRef(false);
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  const nameValue = form.name ?? (user?.name || "");
  const phoneValue = form.phone ?? (user?.phone || "");

  useEffect(() => {
    if (!user?.createdAt) {
      refreshUser().catch(() => {});
    }
  }, [user?.createdAt, refreshUser]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || avatarUploadingRef.current) return;

    setAvatarError("");
    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Image size must be 5 MB or less.");
      return;
    }

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const objectUrl = URL.createObjectURL(file);
    previewUrlRef.current = objectUrl;
    setAvatarPreview(objectUrl);

    const payload = new FormData();
    payload.append("profileImage", file);

    try {
      avatarUploadingRef.current = true;
      setAvatarUploading(true);
      const updatedUser = await updateUserProfile(payload);
      if (updatedUser) setAuthenticatedUser(updatedUser);
      setAvatarPreview("");
      notify.success("Profile photo updated.");
    } catch (err) {
      setAvatarPreview("");
      setAvatarError(err?.message || "Failed to upload profile photo.");
    } finally {
      avatarUploadingRef.current = false;
      setAvatarUploading(false);
    }
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;

    setApiError("");
    setSuccessMessage("");

    const nextErrors = {};
    const trimmedName = nameValue.trim();
    const trimmedPhone = phoneValue.trim();

    if (!trimmedName) {
      nextErrors.name = "Full name is required.";
    } else if (trimmedName.length < 2 || trimmedName.length > 50) {
      nextErrors.name = "Name must be between 2 and 50 characters.";
    }

    if (!trimmedPhone) {
      nextErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      savingRef.current = true;
      setSaving(true);
      const updatedUser = await updateUserProfile({
        name: trimmedName,
        phone: trimmedPhone,
      });
      if (updatedUser) setAuthenticatedUser(updatedUser);
      setForm({ name: null, phone: null });
      setSuccessMessage("Profile details updated.");
    } catch (err) {
      setApiError(err?.message || "Failed to update profile.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordSavingRef.current) return;

    setPasswordApiError("");
    setPasswordSuccess("");

    const nextErrors = {};
    if (!passwordForm.currentPassword) {
      nextErrors.currentPassword = "Current password is required.";
    }
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 8) {
      nextErrors.newPassword = "New password must be at least 8 characters.";
    }
    if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      passwordSavingRef.current = true;
      setPasswordSaving(true);
      await changeUserPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordSuccess("Password updated successfully.");
    } catch (err) {
      setPasswordApiError(err?.message || "Failed to update password.");
    } finally {
      passwordSavingRef.current = false;
      setPasswordSaving(false);
    }
  };

  const hasChanges =
    nameValue.trim() !== (user?.name || "").trim() ||
    phoneValue.trim() !== (user?.phone || "").trim();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-lg font-extrabold tracking-tight text-[var(--nex-text)] sm:text-2xl">
          Admin Profile
        </h1>
        <p className="mt-0.5 text-xs text-[var(--nex-text-muted)]">
          Manage your account details, contact number, and password.
        </p>
      </div>

      {/* Overview Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] p-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="relative shrink-0">
            <UserAvatar
              user={user}
              src={avatarPreview}
              size="lg"
              className="h-14 w-14 text-base"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              aria-label="Change profile photo"
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text)] shadow-xs hover:border-[#80AFFF] disabled:opacity-60"
            >
              {avatarUploading ? (
                <Loader size="small" label="" />
              ) : (
                <FiCamera size={11} />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-[var(--nex-text)]">
              {user?.name || "Admin"}
            </p>
            <p className="flex items-center gap-1.5 truncate text-xs text-[var(--nex-text-muted)]">
              <FiMail size={11} className="shrink-0 text-[#80AFFF]" />
              <span className="truncate">{user?.email}</span>
            </p>
            {user?.phone && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--nex-text-muted)]">
                <FiPhone size={11} className="shrink-0 text-[#80AFFF]" />
                <span>{user.phone}</span>
              </p>
            )}
          </div>
        </div>

        <span className="rounded-md border border-[var(--nex-border)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2868C7] dark:text-[#80AFFF]">
          {user?.role || "admin"}
        </span>

        {avatarError && (
          <p className="w-full text-xs font-semibold text-red-600 dark:text-red-400">
            {avatarError}
          </p>
        )}
      </section>

      {/* Accordion Sections */}
      <div className="divide-y divide-[var(--nex-border)] overflow-hidden rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)]">
        {/* Account Details */}
        <div>
          <button
            type="button"
            onClick={() =>
              setOpenSection((prev) => (prev === "account" ? null : "account"))
            }
            aria-expanded={openSection === "account"}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--nex-hover-bg)]"
          >
            <span className="flex items-center gap-2.5">
              <FiUser size={15} className="text-[#2868C7] dark:text-[#80AFFF]" />
              <span>
                <span className="block text-xs font-bold text-[var(--nex-text)] sm:text-sm">
                  Account Details
                </span>
                <span className="block text-[11px] text-[var(--nex-text-muted)]">
                  Update full name and phone number
                </span>
              </span>
            </span>
            <FiChevronDown
              size={15}
              className={`text-[var(--nex-text-muted)] transition-transform ${
                openSection === "account" ? "rotate-180" : ""
              }`}
            />
          </button>

          {openSection === "account" && (
            <form
              onSubmit={handleAccountSubmit}
              className="space-y-3 border-t border-[var(--nex-border)] p-4"
            >
              <div>
                <label
                  htmlFor="admin-profile-name"
                  className="mb-1 block text-xs font-semibold text-[var(--nex-text)]"
                >
                  Full Name
                </label>
                <input
                  id="admin-profile-name"
                  name="name"
                  type="text"
                  value={nameValue}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setErrors((prev) => ({ ...prev, name: "" }));
                    setApiError("");
                    setSuccessMessage("");
                  }}
                  className="h-9 w-full rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-3 text-xs text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-profile-email"
                  className="mb-1 block text-xs font-semibold text-[var(--nex-text)]"
                >
                  Email Address (Read-only)
                </label>
                <input
                  id="admin-profile-email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="h-9 w-full cursor-not-allowed rounded-lg border border-[var(--nex-border)] bg-[var(--nex-hover-bg)] px-3 text-xs text-[var(--nex-text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-profile-phone"
                  className="mb-1 block text-xs font-semibold text-[var(--nex-text)]"
                >
                  Phone Number
                </label>
                <input
                  id="admin-profile-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  value={phoneValue}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    setErrors((prev) => ({ ...prev, phone: "" }));
                    setApiError("");
                    setSuccessMessage("");
                  }}
                  className="h-9 w-full rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-3 text-xs text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                    {errors.phone}
                  </p>
                )}
              </div>

              {successMessage && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {successMessage}
                </p>
              )}
              {apiError && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {apiError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || !hasChanges}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[var(--nex-btn-bg)] px-4 text-xs font-bold text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {saving && <Loader size="small" label="" />}
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </form>
          )}
        </div>

        {/* Change Password */}
        <div>
          <button
            type="button"
            onClick={() =>
              setOpenSection((prev) => (prev === "password" ? null : "password"))
            }
            aria-expanded={openSection === "password"}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--nex-hover-bg)]"
          >
            <span className="flex items-center gap-2.5">
              <FiLock size={15} className="text-[#2868C7] dark:text-[#80AFFF]" />
              <span>
                <span className="block text-xs font-bold text-[var(--nex-text)] sm:text-sm">
                  Change Password
                </span>
                <span className="block text-[11px] text-[var(--nex-text-muted)]">
                  Update your admin login password
                </span>
              </span>
            </span>
            <FiChevronDown
              size={15}
              className={`text-[var(--nex-text-muted)] transition-transform ${
                openSection === "password" ? "rotate-180" : ""
              }`}
            />
          </button>

          {openSection === "password" && (
            <form
              onSubmit={handlePasswordSubmit}
              className="space-y-3 border-t border-[var(--nex-border)] p-4"
            >
              {[
                {
                  key: "currentPassword",
                  showKey: "current",
                  label: "Current Password",
                },
                {
                  key: "newPassword",
                  showKey: "next",
                  label: "New Password",
                },
                {
                  key: "confirmPassword",
                  showKey: "confirm",
                  label: "Confirm New Password",
                },
              ].map(({ key, showKey, label }) => (
                <div key={key}>
                  <label
                    htmlFor={`admin-${key}`}
                    className="mb-1 block text-xs font-semibold text-[var(--nex-text)]"
                  >
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      id={`admin-${key}`}
                      type={showPasswords[showKey] ? "text" : "password"}
                      value={passwordForm[key]}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }));
                        setPasswordErrors((prev) => ({ ...prev, [key]: "" }));
                        setPasswordApiError("");
                        setPasswordSuccess("");
                      }}
                      className="h-9 w-full rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] pl-3 pr-9 text-xs text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswords((prev) => ({
                          ...prev,
                          [showKey]: !prev[showKey],
                        }))
                      }
                      aria-label={
                        showPasswords[showKey] ? "Hide password" : "Show password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
                    >
                      {showPasswords[showKey] ? (
                        <FiEyeOff size={14} />
                      ) : (
                        <FiEye size={14} />
                      )}
                    </button>
                  </div>
                  {passwordErrors[key] && (
                    <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                      {passwordErrors[key]}
                    </p>
                  )}
                </div>
              ))}

              {passwordSuccess && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {passwordSuccess}
                </p>
              )}
              {passwordApiError && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {passwordApiError}
                </p>
              )}

              <button
                type="submit"
                disabled={passwordSaving}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[var(--nex-btn-bg)] px-4 text-xs font-bold text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {passwordSaving && <Loader size="small" label="" />}
                <span>{passwordSaving ? "Updating..." : "Update Password"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
