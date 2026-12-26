import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiEye,
  FiEyeOff,
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiShield,
} from "react-icons/fi";

import {
  registerUser,
  verifyRegistrationOTP,
  resendRegistrationOTP,
} from "../../../services/auth.service";

import useAuth from "../../../hooks/useAuth";
import AuthShell from "../components/AuthShell";
import {
  authErrorClass,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  authToggleButtonClass,
  resolveRedirectPath,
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
  const { refreshUser } = useAuth();

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [emailForVerification, setEmailForVerification] = useState("");
  const [otpStep, setOtpStep] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState("");

  const redirectTo = resolveRedirectPath(location.state?.from);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    const { name, email, phone, password, confirmPassword } = formData;

    if (!name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (name.trim().length < 2 || name.trim().length > 50) {
      newErrors.name = "Name must be 2 to 50 characters.";
    }

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit Indian phone number.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    } else if (new TextEncoder().encode(password).length > 72) {
      newErrors.password = "Password cannot exceed 72 bytes.";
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
    setNotice("");

    if (!validateForm()) return;

    setSubmitting(true);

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
      setNotice("Verification code sent to your email.");
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email:
          error.response?.data?.message ||
          error.message ||
          "Registration failed. Please try again.",
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOTP = async (event) => {
    event.preventDefault();
    setOtpError("");
    setNotice("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpError("Enter a valid 6-digit OTP.");
      return;
    }

    setSubmitting(true);

    try {
      await verifyRegistrationOTP({
        email: emailForVerification,
        otp,
      });

      await refreshUser();
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setOtpError(
        error.response?.data?.message ||
          error.message ||
          "OTP verification failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    setOtpError("");
    setNotice("");
    setResending(true);

    try {
      await resendRegistrationOTP(emailForVerification);
      setOtp("");
      setNotice("A new verification code has been sent.");
    } catch (error) {
      setOtpError(
        error.response?.data?.message ||
          error.message ||
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setResending(false);
    }
  };

  const renderError = (message) =>
    message ? (
      <p className={authErrorClass} role="alert">
        {message}
      </p>
    ) : null;

  return (
    <AuthShell>
      {!otpStep ? (
        <>
          <div className="mb-6">
            <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#80AFFF]">
              GET STARTED
            </p>

            <h1 className="text-2xl font-bold tracking-[-0.03em] text-white">
              Create your account
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-white/70">
              Join NEXTRIDE and make every journey comfortable.
            </p>
          </div>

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
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name)}
                  className={authInputClass(errors.name)}
                />
              </div>

              {renderError(errors.name)}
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
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  className={authInputClass(errors.email)}
                />
              </div>

              {renderError(errors.email)}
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
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.phone)}
                  className={authInputClass(errors.phone)}
                />
              </div>

              {renderError(errors.phone)}
            </div>

            <div>
              <label htmlFor="password" className={authLabelClass}>
                Password
              </label>

              <div className="relative">
                <FiLock size={16} className={authIconClass} />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  className={`${authInputClass(errors.password)} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={authToggleButtonClass}
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>

              {renderError(errors.password)}
            </div>

            <div>
              <label htmlFor="confirmPassword" className={authLabelClass}>
                Confirm password
              </label>

              <div className="relative">
                <FiLock size={16} className={authIconClass} />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`${authInputClass(errors.confirmPassword)} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className={authToggleButtonClass}
                >
                  {showConfirmPassword ? (
                    <FiEyeOff size={16} />
                  ) : (
                    <FiEye size={16} />
                  )}
                </button>
              </div>

              {renderError(errors.confirmPassword)}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`${authPrimaryButtonClass} mt-2`}
            >
              {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#80AFFF]/30 bg-[#06132F] text-[#80AFFF]">
              <FiShield size={20} />
            </div>

            <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#80AFFF]">
              EMAIL VERIFICATION
            </p>

            <h1 className="text-2xl font-bold tracking-[-0.03em] text-white">
              Verify your email
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-white/70">
              Enter the 6-digit code sent to
            </p>

            <p className="mt-1 break-all text-sm font-semibold text-[#F8F0E5]">
              {emailForVerification}
            </p>
          </div>

          <form onSubmit={handleVerifyOTP} noValidate className="space-y-4">
            <div>
              <label htmlFor="otp" className={authLabelClass}>
                Verification code
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setOtpError("");
                }}
                disabled={submitting}
                aria-invalid={Boolean(otpError)}
                className={`h-12 w-full rounded-xl border bg-[#06132F] px-4 text-center text-lg font-bold tracking-[0.4em] text-white outline-none transition-colors placeholder:text-sm placeholder:font-medium placeholder:tracking-normal placeholder:text-white/40 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${
                  otpError
                    ? "border-red-400/75 focus:border-red-300 focus:ring-red-400/20"
                    : "border-white/15 focus:border-[#80AFFF] focus:ring-[#80AFFF]/20"
                }`}
              />

              {renderError(otpError)}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={authPrimaryButtonClass}
            >
              {submitting ? "VERIFYING..." : "VERIFY EMAIL"}
            </button>

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resending || submitting}
              className={`w-full py-1 text-xs ${authLinkClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {resending ? "SENDING..." : "Resend verification code"}
            </button>

            <button
              type="button"
              onClick={() => {
                setOtpStep(false);
                setOtp("");
                setOtpError("");
                setNotice("");
              }}
              disabled={submitting || resending}
              className="w-full py-1 text-xs font-medium text-white/60 transition-colors hover:text-white disabled:opacity-50"
            >
              Back to registration
            </button>
          </form>
        </>
      )}

      {notice && (
        <p
          className="mt-4 rounded-xl border border-[#80AFFF]/30 bg-[#06132F] px-3.5 py-2.5 text-center text-xs font-medium text-[#F8F0E5]"
          role="status"
        >
          {notice}
        </p>
      )}

      <div className="mt-6 border-t border-white/15 pt-5 text-center">
        <p className="text-xs text-white/70">
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className={authLinkClass}
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
