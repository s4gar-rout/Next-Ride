import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiCheckCircle, FiMail } from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import { forgotPassword, resetPassword } from "../../../services/auth.service";
import AuthAlert from "../components/AuthAlert";
import AuthShell from "../components/AuthShell";
import OtpInput from "../components/OtpInput";
import PasswordField from "../components/PasswordField";
import useCooldown from "../hooks/useCooldown";
import {
  EMAIL_REGEX,
  OTP_REGEX,
  RESEND_COOLDOWN_SECONDS,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  extractRetryAfterSeconds,
  mapBackendErrors,
  validatePassword,
} from "../components/authStyles";

const GENERIC_RESEND_MESSAGE =
  "If an account exists with this email, a password reset OTP has been sent.";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticatedUser } = useAuth();

  const initialEmail =
    typeof location.state?.email === "string" ? location.state.email : "";
  const arrivedAfterSend = Boolean(location.state?.sent);

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState(
    arrivedAfterSend ? GENERIC_RESEND_MESSAGE : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const submittingRef = useRef(false);
  const resendingRef = useRef(false);

  const cooldown = useCooldown(arrivedAfterSend ? RESEND_COOLDOWN_SECONDS : 0);

  const loginState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(email.trim() ? { email: email.trim().toLowerCase() } : {}),
    ...(resetSuccess
      ? {
          notice:
            successMessage ||
            "Password reset successfully. Please sign in with your new password.",
        }
      : {}),
  };

  useEffect(() => {
    if (!resetSuccess) return;

    const timerId = window.setTimeout(() => {
      navigate("/login", {
        replace: true,
        state: {
          ...(location.state?.from ? { from: location.state.from } : {}),
          email: email.trim().toLowerCase(),
          notice:
            successMessage ||
            "Password reset successfully. Please sign in with your new password.",
        },
      });
    }, 2200);

    return () => window.clearTimeout(timerId);
  }, [resetSuccess, navigate, email, successMessage, location.state]);

  const clearFieldError = (field) => {
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setFormError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!OTP_REGEX.test(otp)) {
      newErrors.otp = "Enter a valid 6-digit verification code.";
    }

    const passwordError = validatePassword(newPassword, "New password");
    if (passwordError) {
      newErrors.newPassword = passwordError;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setNotice("");
    setFormError("");

    if (!validateForm()) return;

    setSubmitting(true);
    submittingRef.current = true;

    try {
      const response = await resetPassword({
        email: email.trim().toLowerCase(),
        otp,
        newPassword,
      });

      setAuthenticatedUser(null);
      notify.success("Password reset successfully.");
      setSuccessMessage(
        response?.message ||
          "Password reset successfully. Please sign in with your new password."
      );
      setResetSuccess(true);
    } catch (error) {
      const mapped = mapBackendErrors(error, ["email", "otp", "newPassword"]);
      setErrors(mapped.fieldErrors);
      setFormError(mapped.formError || "");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendingRef.current || submittingRef.current || cooldown.isActive) {
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrors((prev) => ({
        ...prev,
        email: "Enter a valid email address to resend the code.",
      }));
      return;
    }

    setFormError("");
    setNotice("");
    setErrors((prev) => ({ ...prev, email: "", otp: "" }));
    setResending(true);
    resendingRef.current = true;

    try {
      const response = await forgotPassword(normalizedEmail);
      setOtp("");
      setNotice(response?.message || GENERIC_RESEND_MESSAGE);
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          error.message ||
          "Unable to send reset code. Please try again."
      );

      if (error.response?.status === 429) {
        cooldown.start(extractRetryAfterSeconds(error));
      }
    } finally {
      resendingRef.current = false;
      setResending(false);
    }
  };

  if (resetSuccess) {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--nex-badge-success-border)] bg-[var(--nex-badge-success-bg)] text-[var(--nex-badge-success-text)]">
            <FiCheckCircle size={24} />
          </div>

          <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[var(--nex-focus-ring)]">
            PASSWORD UPDATED
          </p>

          <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
            All set!
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--nex-text-muted)]">
            {successMessage}
          </p>

          <Link
            to="/login"
            replace
            state={loginState}
            className={`${authPrimaryButtonClass} mt-6`}
          >
            SIGN IN NOW
          </Link>

          <p className="mt-4 text-xs text-[var(--nex-text-muted)]">
            Redirecting to sign in...
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-6 pr-10">
        <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
          RESET PASSWORD
        </p>

        <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
          Set a new password
        </h1>

        <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
          Enter your 6-digit verification code and choose a new password.
        </p>
      </div>

      {notice && !formError && (
        <div className="mb-4">
          <AuthAlert variant="info" message={notice} />
        </div>
      )}

      {formError && (
        <div className="mb-4">
          <AuthAlert variant="error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="reset-email" className={authLabelClass}>
            Email address
          </label>

          <div className="relative">
            <FiMail size={16} className={authIconClass} />

            <input
              id="reset-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={errors.email || "Enter your registered email"}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError("email");
              }}
              disabled={submitting}
              title={errors.email || undefined}
              aria-invalid={Boolean(errors.email)}
              className={authInputClass(errors.email)}
            />
          </div>
        </div>

        <OtpInput
          id="reset-otp"
          label="Verification code"
          value={otp}
          onChange={(nextValue) => {
            setOtp(nextValue);
            clearFieldError("otp");
          }}
          error={errors.otp}
          disabled={submitting}
        />

        <PasswordField
          id="newPassword"
          name="newPassword"
          label="New password"
          placeholder="Create a new password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => {
            setNewPassword(event.target.value);
            clearFieldError("newPassword");
          }}
          error={errors.newPassword}
          disabled={submitting}
          helperText="At least 8 characters."
        />

        <PasswordField
          id="confirmNewPassword"
          name="confirmNewPassword"
          label="Confirm new password"
          placeholder="Confirm your new password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearFieldError("confirmPassword");
          }}
          error={errors.confirmPassword}
          disabled={submitting}
        />

        <button
          type="submit"
          disabled={submitting}
          className={`${authPrimaryButtonClass} mt-2 gap-2`}
        >
          {submitting && <Loader size="small" label="" />}
          <span>{submitting ? "UPDATING PASSWORD..." : "RESET PASSWORD"}</span>
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || submitting || cooldown.isActive}
          className={`inline-flex w-full items-center justify-center gap-2 py-1 text-xs ${authLinkClass} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {resending && <Loader size="small" label="" />}
          <span>
            {resending
              ? "Sending..."
              : cooldown.isActive
                ? `Resend code in ${cooldown.secondsLeft}s`
                : "Resend reset code"}
          </span>
        </button>
      </form>

      <div className="mt-6 border-t border-[var(--nex-border)] pt-5 text-center">
        <p className="text-xs text-[var(--nex-text-muted)]">
          Back to{" "}
          <Link
            to="/login"
            state={location.state?.from ? { from: location.state.from } : null}
            className={authLinkClass}
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
