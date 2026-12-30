import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiMail, FiPhone, FiShield, FiUser } from "react-icons/fi";

import {
  registerUser,
  resendRegistrationOTP,
  verifyRegistrationOTP,
} from "../../../services/auth.service";

import useAuth from "../../../hooks/useAuth";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import AuthAlert from "../components/AuthAlert";
import AuthShell from "../components/AuthShell";
import OtpInput from "../components/OtpInput";
import PasswordField from "../components/PasswordField";
import useCooldown from "../hooks/useCooldown";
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
  extractRetryAfterSeconds,
  mapBackendErrors,
  resolveRedirectPath,
  validatePassword,
} from "../components/authStyles";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, setAuthenticatedUser } = useAuth();

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [emailForVerification, setEmailForVerification] = useState("");
  const [otpStep, setOtpStep] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState("");

  const submittingRef = useRef(false);
  const resendingRef = useRef(false);

  const cooldown = useCooldown(0);
  const redirectTo = resolveRedirectPath(location.state?.from);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const { password, confirmPassword } = formData;

    if (!name) {
      newErrors.name = "Full name is required.";
    } else if (name.length < 2 || name.length > 50) {
      newErrors.name = "Name must be 2 to 50 characters.";
    }

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!INDIAN_PHONE_REGEX.test(phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian phone number.";
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setNotice("");
    setFormError("");

    if (!validateForm()) return;

    setSubmitting(true);
    submittingRef.current = true;

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
      };

      await registerUser(payload);

      setEmailForVerification(payload.email);
      setOtpStep(true);
      setOtp("");
      setOtpError("");
      setFormError("");
      setNotice("A 6-digit verification code has been sent to your email.");
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      const mapped = mapBackendErrors(error, [
        "name",
        "email",
        "phone",
        "password",
      ]);
      setErrors(mapped.fieldErrors);
      setFormError(mapped.formError);

      if (error.response?.status === 429) {
        cooldown.start(extractRetryAfterSeconds(error));
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleVerifyOTP = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setOtpError("");
    setNotice("");

    if (!OTP_REGEX.test(otp)) {
      setOtpError("Enter a valid 6-digit verification code.");
      return;
    }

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
        navigate(redirectTo, { replace: true });
      } else {
        notify.success("Email verified successfully. Please sign in.");
        navigate("/login", {
          replace: true,
          state: {
            ...(location.state?.from ? { from: location.state.from } : {}),
            email: emailForVerification,
            notice: "Email verified successfully. Please sign in to continue.",
          },
        });
      }
    } catch (error) {
      const mapped = mapBackendErrors(error, ["otp", "email"]);
      setOtpError(
        mapped.fieldErrors.otp ||
          mapped.fieldErrors.email ||
          mapped.formError ||
          "OTP verification failed. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendingRef.current || submittingRef.current || cooldown.isActive) {
      return;
    }

    setOtpError("");
    setNotice("");
    setResending(true);
    resendingRef.current = true;

    try {
      await resendRegistrationOTP(emailForVerification);
      setOtp("");
      setNotice("A new verification code has been sent to your email.");
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setOtpError(
        error.response?.data?.message ||
          error.message ||
          "Unable to resend OTP. Please try again."
      );

      if (error.response?.status === 429) {
        cooldown.start(extractRetryAfterSeconds(error));
      }
    } finally {
      resendingRef.current = false;
      setResending(false);
    }
  };

  if (loading) {
    return (
      <Loader
        size="medium"
        label="Loading session"
        fullScreen
        className="text-[#80AFFF]"
      />
    );
  }

  if (isAuthenticated && !otpStep) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <AuthShell>
      {!otpStep ? (
        <>
          <div className="mb-6 pr-10">
            <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
              GET STARTED
            </p>

            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
              Create your account
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
              Join NEXTRIDE and make every journey comfortable.
            </p>
          </div>

          {formError && (
            <div className="mb-4">
              <AuthAlert variant="error" message={formError} />
            </div>
          )}

          <form onSubmit={handleRegister} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className={authLabelClass}>
                Full name
              </label>

              <div className="relative">
                <FiUser size={16} className={authIconClass} />

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={errors.name || "Enter your full name"}
                  value={formData.name}
                  onChange={handleChange}
                  disabled={submitting}
                  title={errors.name || undefined}
                  aria-invalid={Boolean(errors.name)}
                  className={authInputClass(errors.name)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={authLabelClass}>
                Email address
              </label>

              <div className="relative">
                <FiMail size={16} className={authIconClass} />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={errors.email || "Enter your email"}
                  value={formData.email}
                  onChange={handleChange}
                  disabled={submitting}
                  title={errors.email || undefined}
                  aria-invalid={Boolean(errors.email)}
                  className={authInputClass(errors.email)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className={authLabelClass}>
                Mobile number
              </label>

              <div className="relative">
                <FiPhone size={16} className={authIconClass} />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder={errors.phone || "10-digit Indian mobile number"}
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={submitting}
                  title={errors.phone || undefined}
                  aria-invalid={Boolean(errors.phone)}
                  className={authInputClass(errors.phone)}
                />
              </div>
            </div>

            <PasswordField
              id="password"
              name="password"
              label="Password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              disabled={submitting}
              helperText="At least 8 characters."
            />

            <PasswordField
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              disabled={submitting}
            />

            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButtonClass} mt-2 gap-2`}
            >
              {submitting && <Loader size="small" label="" />}
              <span>{submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}</span>
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--nex-focus-ring)]/30 bg-[var(--nex-surface-elevated)] text-[var(--nex-focus-ring)]">
              <FiShield size={20} />
            </div>

            <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[var(--nex-focus-ring)]">
              EMAIL VERIFICATION
            </p>

            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
              Verify your email
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
              Enter the 6-digit code sent to
            </p>

            <p className="mt-1 break-all text-sm font-semibold text-[var(--nex-text)]">
              {emailForVerification}
            </p>
          </div>

          {notice && (
            <div className="mb-4">
              <AuthAlert variant="info" message={notice} />
            </div>
          )}

          <form onSubmit={handleVerifyOTP} noValidate className="space-y-4">
            <OtpInput
              id="register-otp"
              label="Verification code"
              value={otp}
              onChange={(nextValue) => {
                setOtp(nextValue);
                setOtpError("");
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
              <span>{submitting ? "VERIFYING..." : "VERIFY EMAIL"}</span>
            </button>

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resending || submitting || cooldown.isActive}
              className={`inline-flex w-full items-center justify-center gap-2 py-1 text-xs ${authLinkClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {resending && <Loader size="small" label="" />}
              <span>
                {resending
                  ? "Sending..."
                  : cooldown.isActive
                    ? `Resend code in ${cooldown.secondsLeft}s`
                    : "Resend verification code"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOtpStep(false);
                setOtp("");
                setOtpError("");
                setNotice("");
                setFormError("");
              }}
              disabled={submitting || resending}
              className="w-full py-1 text-xs font-medium text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)] disabled:opacity-50"
            >
              Back to registration
            </button>
          </form>
        </>
      )}

      <div className="mt-6 border-t border-[var(--nex-border)] pt-5 text-center">
        <p className="text-xs text-[var(--nex-text-muted)]">
          Already have an account?{" "}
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
