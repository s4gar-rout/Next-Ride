import { useEffect, useState } from "react";
import { FiPhone } from "react-icons/fi";
import Loader from "../../../components/Loader";
import {
  getBusinessContact,
  updateBusinessContact,
} from "../../../services/settings.service";

export default function AdminSettings() {
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneInput, setPhoneInput] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getBusinessContact()
      .then((phone) => {
        if (!active || !phone) return;
        setSavedPhone(phone);
        if (phone.startsWith("+91")) {
          setCountryCode("+91");
          setPhoneInput(phone.slice(3).trim());
        } else {
          setPhoneInput(phone);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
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

  if (loading) {
    return (
      <div className="flex min-h-[40dvh] w-full items-center justify-center text-[var(--nex-text)]">
        <Loader size="medium" label="Loading business phone settings" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-lg font-extrabold tracking-tight text-[var(--nex-text)] sm:text-2xl">
          Business Phone
        </h1>
        <p className="mt-0.5 text-xs text-[var(--nex-text-muted)]">
          Primary booking phone number used for homepage Call Now buttons.
        </p>
      </div>

      <section className="rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface)] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--nex-border)] pb-3">
          <div className="flex items-center gap-2">
            <FiPhone size={15} className="text-[#2868C7] dark:text-[#80AFFF]" />
            <h2 className="text-sm font-bold text-[var(--nex-text)]">
              Contact Number
            </h2>
          </div>
          {savedPhone && (
            <span className="rounded-md border border-[var(--nex-border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nex-text)]">
              Active: {savedPhone}
            </span>
          )}
        </div>

        <form onSubmit={handleSavePhone} className="space-y-3">
          <div>
            <label
              htmlFor="admin-booking-phone"
              className="mb-1.5 block text-xs font-semibold text-[var(--nex-text)]"
            >
              Primary Booking Phone Number
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                disabled={savingPhone}
                className="h-9 rounded-lg border border-[var(--nex-input-border)] bg-[var(--nex-input-bg)] px-2.5 text-xs font-semibold text-[var(--nex-text)] outline-none focus:border-[var(--nex-focus-ring)]"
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
                className={`h-9 min-w-0 flex-1 rounded-lg border bg-[var(--nex-input-bg)] px-3 text-xs font-medium text-[var(--nex-text)] outline-none ${
                  phoneError
                    ? "border-red-500 placeholder:text-red-500"
                    : "border-[var(--nex-input-border)] focus:border-[var(--nex-focus-ring)]"
                }`}
              />
            </div>
          </div>

          {phoneSuccess && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status">
              {phoneSuccess}
            </p>
          )}
          {phoneError && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400" role="alert">
              {phoneError}
            </p>
          )}

          <button
            type="submit"
            disabled={savingPhone}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[var(--nex-btn-bg)] px-4 text-xs font-bold text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingPhone && <Loader size="small" label="" />}
            <span>{savingPhone ? "Saving..." : "Save Changes"}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
