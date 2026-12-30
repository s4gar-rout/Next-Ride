import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiMail, FiPhone, FiShield, FiUser, FiX } from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import BrandLogo from "../../../components/BrandLogo";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import {
  registerUser,
  resendRegistrationOTP,
  verifyRegistrationOTP,
} from "../../../services/auth.service";
import useCooldown from "../hooks/useCooldown";
import AuthAlert from "./AuthAlert";
import OtpInput from "./OtpInput";
import PasswordField from "./PasswordField";
import {
  EMAIL_REGEX,
  INDIAN_PHONE_REGEX,
  OTP_REGEX,
  RESEND_COOLDOWN_SECONDS,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  authSecondaryButtonClass,
  extractRetryAfterSeconds,
  mapBackendErrors,
  validatePassword,
} from "./authStyles";

export default function AuthModal({ isOpen, initialMode = "login", onClose }) {
  if (!isOpen) return null;

  return (
    <AuthModalContent
      key={initialMode}
      initialMode={initialMode}
      onClose={onClose}
    />
  );
}

function AuthModalContent({ initialMode, onClose }) {
  const { login, setAuthenticatedUser } = useAuth();
  const [mode, setMode] = useState(initialMode); // "login" | "register"
  const [otpStep, setOtpStep] = useState(false);

  // Login state
  const [loginData, setLoginData] = useState({ identifier: "", password: "" });
  const [loginErrors, setLoginErrors] = useState({});

  // Register state
  const [regData, setRegData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [regErrors, setRegErrors] = useState({});

  // OTP state
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [emailForVerification, setEmailForVerification] = useState("");

  // Shared state
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const submittingRef = useRef(false);
  const resendingRef = useRef(false);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const cooldown = useCooldown(0);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [onClose]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setOtpStep(false);
    setFormError("");
    setNotice("");
    setLoginErrors({});
    setRegErrors({});
    setOtpError("");
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const identifier = loginData.identifier.trim();
    const password = loginData.password;
    const nextErrors = {};
    const isEmail = EMAIL_REGEX.test(identifier);
    const isPhone = INDIAN_PHONE_REGEX.test(identifier);

    if (!identifier) {
      nextErrors.identifier = "Email or phone number is required.";
    } else if (!isEmail && !isPhone) {
      nextErrors.identifier =
        "Enter a valid email address or 10-digit Indian phone number.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      setFormError("");
      return;
    }

    setLoginErrors({});
    setFormError("");
    setSubmitting(true);
    submittingRef.current = true;

    try {
      await login({
        identifier: isEmail ? identifier.toLowerCase() : identifier,
        password,
      });
      onClose();
    } catch (error) {
      const mapped = mapBackendErrors(error, ["identifier", "password"]);
      setLoginErrors(mapped.fieldErrors);
      setFormError(
        mapped.formError ||
          (Object.keys(mapped.fieldErrors).length === 0
            ? "Invalid email/phone number or password."
            : "")
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {};
    const name = regData.name.trim();
    const email = regData.email.trim();
    const phone = regData.phone.trim();
    const { password, confirmPassword } = regData;

    if (!name) nextErrors.name = "Full name is required.";
    else if (name.length < 2 || name.length > 50)
      nextErrors.name = "Name must be 2 to 50 characters.";

    if (!email) nextErrors.email = "Email address is required.";
    else if (!EMAIL_REGEX.test(email))
      nextErrors.email = "Enter a valid email address.";

    if (!phone) nextErrors.phone = "Phone number is required.";
    else if (!INDIAN_PHONE_REGEX.test(phone))
      nextErrors.phone = "Enter a valid 10-digit Indian phone number.";

    const pwdErr = validatePassword(password);
    if (pwdErr) nextErrors.password = pwdErr;

    if (!confirmPassword)
      nextErrors.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword)
      nextErrors.confirmPassword = "Passwords do not match.";

    if (Object.keys(nextErrors).length > 0) {
      setRegErrors(nextErrors);
      setFormError("");
      return;
    }

    setRegErrors({});
    setFormError("");
    setSubmitting(true);
    submittingRef.current = true;

    try {
      const normalizedEmail = email.toLowerCase();
      const response = await registerUser({
        name,
        email: normalizedEmail,
        phone,
        password,
      });

      setEmailForVerification(normalizedEmail);
      setOtp("");
      setOtpError("");
      setNotice(
        response?.message ||
          `We've sent a 6-digit verification code to ${normalizedEmail}.`
      );
      setOtpStep(true);
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      const mapped = mapBackendErrors(error, [
        "name",
        "email",
        "phone",
        "password",
      ]);
      setRegErrors(mapped.fieldErrors);
      setFormError(mapped.formError || "");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    if (!OTP_REGEX.test(otp)) {
      setOtpError("Enter the 6-digit verification code.");
      return;
    }

    setOtpError("");
    setFormError("");
    setSubmitting(true);
    submittingRef.current = true;

    try {
      const result = await verifyRegistrationOTP({
        email: emailForVerification,
        otp,
      });

      if (result?.user) {
        setAuthenticatedUser(result.user);
        notify.success("Email verified successfully. Welcome to NEXTRIDES!");
        onClose();
      } else {
        notify.success("Email verified successfully. Please sign in.");
        switchMode("login");
      }
    } catch (error) {
      const mapped = mapBackendErrors(error, ["otp"]);
      setOtpError(mapped.fieldErrors.otp || "");
      setFormError(mapped.formError || "");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendingRef.current || cooldown.isActive || !emailForVerification) return;
    resendingRef.current = true;
    setResending(true);
    setFormError("");
    setOtpError("");

    try {
      const response = await resendRegistrationOTP({
        email: emailForVerification,
      });
      setNotice(
        response?.message ||
          `A new 6-digit verification code has been sent to ${emailForVerification}.`
      );
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      const mapped = mapBackendErrors(error);
      setFormError(mapped.formError || "");
      if (error.response?.status === 429) {
        cooldown.start(extractRetryAfterSeconds(error));
      }
    } finally {
      resendingRef.current = false;
      setResending(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex min-h-dvh w-screen items-center justify-center bg-[#040B1A]/70 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6 text-[var(--nex-text)] shadow-[var(--nex-shadow)] dark:border-white/20 dark:bg-[#07152D]/95 dark:text-[#F5F0E7] dark:shadow-[0_24px_64px_rgba(0,0,0,0.5)] dark:ring-1 dark:ring-inset dark:ring-white/10 dark:backdrop-blur-2xl sm:p-7"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close authentication"
          className="group absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] text-[#082052] transition-all duration-200 hover:scale-105 hover:border-[#082052]/35 hover:bg-[#EFE7DA] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] motion-reduce:transition-none motion-reduce:hover:scale-100 dark:border-white/15 dark:bg-white/5 dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <FiX
            size={18}
            className="transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
          />
        </button>

        <div className="mb-5 pr-10">
          <BrandLogo className="text-xs tracking-[0.26em] text-[var(--nex-text)] dark:text-[#F5F0E7]" />
          <h2 id="auth-modal-title" className="mt-1.5 text-2xl font-bold text-[var(--nex-text)]">
            {otpStep
              ? "Verify your email"
              : mode === "login"
                ? "Welcome back"
                : "Create your account"}
          </h2>
          <p className="mt-1 text-xs text-[var(--nex-text-muted)]">
            {otpStep
              ? `Enter the 6-digit code sent to ${emailForVerification}`
              : mode === "login"
                ? "Sign in to manage your chauffeur-driven bookings."
                : "Join NEXTRIDES for effortless chauffeur-driven travel."}
          </p>
        </div>

        {notice && !formError && (
          <div className="mb-4">
            <AuthAlert variant="success" message={notice} />
          </div>
        )}
        {formError && (
          <div className="mb-4">
            <AuthAlert variant="error" message={formError} />
          </div>
        )}

        {otpStep ? (
          <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
            <OtpInput
              id="modal-otp"
              label="Verification code"
              value={otp}
              onChange={(val) => {
                setOtp(val);
                setOtpError("");
                setFormError("");
              }}
              error={otpError}
              disabled={submitting}
            />

            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButtonClass} gap-2`}
            >
              {submitting && <Loader size="small" label="" />}
              <span>{submitting ? "VERIFYING..." : "VERIFY & CONTINUE"}</span>
            </button>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resending || cooldown.isActive}
              className={`${authSecondaryButtonClass} gap-2`}
            >
              {resending && <Loader size="small" label="" />}
              <span>
                {resending
                  ? "RESENDING..."
                  : cooldown.isActive
                    ? `RESEND CODE IN ${cooldown.secondsLeft}S`
                    : "RESEND CODE"}
              </span>
            </button>
          </form>
        ) : mode === "login" ? (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="modal-identifier" className={authLabelClass}>
                Email or phone number
              </label>
              <div className="relative">
                <FiMail size={16} className={authIconClass} />
                <input
                  id="modal-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder={
                    loginErrors.identifier || "Email or 10-digit mobile number"
                  }
                  value={loginData.identifier}
                  onChange={(e) => {
                    setLoginData((p) => ({ ...p, identifier: e.target.value }));
                    setLoginErrors((p) => ({ ...p, identifier: "" }));
                    setFormError("");
                  }}
                  disabled={submitting}
                  title={loginErrors.identifier || undefined}
                  aria-invalid={Boolean(loginErrors.identifier)}
                  className={authInputClass(loginErrors.identifier)}
                />
              </div>
            </div>

            <PasswordField
              id="modal-password"
              name="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={loginData.password}
              onChange={(e) => {
                setLoginData((p) => ({ ...p, password: e.target.value }));
                setLoginErrors((p) => ({ ...p, password: "" }));
                setFormError("");
              }}
              error={loginErrors.password}
              disabled={submitting}
              labelAction={
                <Link
                  to="/forgot-password"
                  onClick={onClose}
                  className={`text-xs ${authLinkClass}`}
                >
                  Forgot password?
                </Link>
              }
            />

            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButtonClass} gap-2`}
            >
              {submitting && <Loader size="small" label="" />}
              <span>{submitting ? "SIGNING IN..." : "SIGN IN"}</span>
            </button>

            <p className="pt-1 text-center text-xs text-[var(--nex-text-muted)]">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={authLinkClass}
              >
                Sign Up
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="modal-name" className={authLabelClass}>
                Full name
              </label>
              <div className="relative">
                <FiUser size={16} className={authIconClass} />
                <input
                  id="modal-name"
                  type="text"
                  autoComplete="name"
                  placeholder={regErrors.name || "Enter your full name"}
                  value={regData.name}
                  onChange={(e) => {
                    setRegData((p) => ({ ...p, name: e.target.value }));
                    setRegErrors((p) => ({ ...p, name: "" }));
                    setFormError("");
                  }}
                  disabled={submitting}
                  title={regErrors.name || undefined}
                  aria-invalid={Boolean(regErrors.name)}
                  className={authInputClass(regErrors.name)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="modal-email" className={authLabelClass}>
                Email address
              </label>
              <div className="relative">
                <FiMail size={16} className={authIconClass} />
                <input
                  id="modal-email"
                  type="email"
                  autoComplete="email"
                  placeholder={regErrors.email || "Enter your email"}
                  value={regData.email}
                  onChange={(e) => {
                    setRegData((p) => ({ ...p, email: e.target.value }));
                    setRegErrors((p) => ({ ...p, email: "" }));
                    setFormError("");
                  }}
                  disabled={submitting}
                  title={regErrors.email || undefined}
                  aria-invalid={Boolean(regErrors.email)}
                  className={authInputClass(regErrors.email)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="modal-phone" className={authLabelClass}>
                Mobile number
              </label>
              <div className="relative">
                <FiPhone size={16} className={authIconClass} />
                <input
                  id="modal-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={regErrors.phone || "10-digit Indian mobile number"}
                  value={regData.phone}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setRegData((p) => ({ ...p, phone: v }));
                    setRegErrors((p) => ({ ...p, phone: "" }));
                    setFormError("");
                  }}
                  disabled={submitting}
                  title={regErrors.phone || undefined}
                  aria-invalid={Boolean(regErrors.phone)}
                  className={authInputClass(regErrors.phone)}
                />
              </div>
            </div>

            <PasswordField
              id="modal-reg-password"
              name="password"
              label="Password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={regData.password}
              onChange={(e) => {
                setRegData((p) => ({ ...p, password: e.target.value }));
                setRegErrors((p) => ({ ...p, password: "" }));
                setFormError("");
              }}
              error={regErrors.password}
              disabled={submitting}
            />

            <PasswordField
              id="modal-confirm-password"
              name="confirmPassword"
              label="Confirm password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={regData.confirmPassword}
              onChange={(e) => {
                setRegData((p) => ({ ...p, confirmPassword: e.target.value }));
                setRegErrors((p) => ({ ...p, confirmPassword: "" }));
                setFormError("");
              }}
              error={regErrors.confirmPassword}
              disabled={submitting}
            />

            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButtonClass} gap-2`}
            >
              {submitting && <Loader size="small" label="" />}
              <span>{submitting ? "CREATING ACCOUNT..." : "SIGN UP"}</span>
            </button>

            <p className="pt-1 text-center text-xs text-[var(--nex-text-muted)]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={authLinkClass}
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[var(--nex-border)] pt-3 text-[11px] text-[var(--nex-text-muted)]">
          <FiShield size={12} />
          <span>Protected by NEXTRIDES HttpOnly cookie security</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
