import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiMail, FiLock } from "react-icons/fi";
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

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = resolveRedirectPath(location.state?.from);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const identifier = formData.identifier.trim();
    const password = formData.password;
    const newErrors = {};

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const isPhone = /^[6-9]\d{9}$/.test(identifier);

    if (!identifier) {
      newErrors.identifier = "Email or phone number is required.";
    } else if (!isEmail && !isPhone) {
      newErrors.identifier = "Enter a valid email or phone number.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await login({ identifier, password });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrors({
        password:
          error.response?.data?.message ||
          error.message ||
          "Invalid email/phone number or password.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#06132F]">
        <div
          className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#80AFFF]"
          aria-label="Loading session"
        />
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <AuthShell>
      <div className="mb-6">
        <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#80AFFF]">
          WELCOME BACK
        </p>

        <h1 className="text-2xl font-bold tracking-[-0.03em] text-white">
          Sign in to your account
        </h1>

        <p className="mt-1.5 text-sm leading-6 text-white/70">
          Enter your details to continue your journey.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="identifier" className={authLabelClass}>
            Email or phone number
          </label>

          <div className="relative">
            <FiMail size={16} className={authIconClass} />

            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="Email or mobile number"
              value={formData.identifier}
              onChange={handleChange}
              disabled={submitting}
              aria-invalid={Boolean(errors.identifier)}
              className={authInputClass(errors.identifier)}
            />
          </div>

          {errors.identifier && (
            <p className={authErrorClass} role="alert">
              {errors.identifier}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="password" className="text-xs font-semibold text-[#F8F0E5]/90">
              Password
            </label>

            <Link
              to="/forgot-password"
              className={`text-xs ${authLinkClass}`}
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <FiLock size={16} className={authIconClass} />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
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

          {errors.password && (
            <p className={authErrorClass} role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`${authPrimaryButtonClass} mt-2`}
        >
          {submitting ? "SIGNING IN..." : "SIGN IN"}
        </button>
      </form>

      <div className="mt-6 border-t border-white/15 pt-5 text-center">
        <p className="text-xs text-white/70">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            state={location.state}
            className={authLinkClass}
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
