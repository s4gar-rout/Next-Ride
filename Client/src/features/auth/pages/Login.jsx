import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import AuthAlert from "../components/AuthAlert";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import {
  EMAIL_REGEX,
  INDIAN_PHONE_REGEX,
  authErrorClass,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  mapBackendErrors,
  resolveRedirectPath,
} from "../components/authStyles";

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    identifier:
      typeof location.state?.email === "string" ? location.state.email : "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);

  const redirectTo = resolveRedirectPath(location.state?.from);
  const notice =
    typeof location.state?.notice === "string" ? location.state.notice : "";

  const trimmedIdentifier = formData.identifier.trim();
  const forgotPasswordState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(EMAIL_REGEX.test(trimmedIdentifier)
      ? { email: trimmedIdentifier.toLowerCase() }
      : {}),
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const identifier = formData.identifier.trim();
    const password = formData.password;
    const newErrors = {};

    const isEmail = EMAIL_REGEX.test(identifier);
    const isPhone = INDIAN_PHONE_REGEX.test(identifier);

    if (!identifier) {
      newErrors.identifier = "Email or phone number is required.";
    } else if (!isEmail && !isPhone) {
      newErrors.identifier =
        "Enter a valid email address or 10-digit Indian phone number.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setFormError("");
      return;
    }

    setErrors({});
    setFormError("");
    setSubmitting(true);
    submittingRef.current = true;

    try {
      await login({
        identifier: isEmail ? identifier.toLowerCase() : identifier,
        password,
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const mapped = mapBackendErrors(error, ["identifier", "password"]);
      setErrors(mapped.fieldErrors);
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
              placeholder="Email or 10-digit mobile number"
              value={formData.identifier}
              onChange={handleChange}
              disabled={submitting}
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={
                errors.identifier ? "identifier-error" : undefined
              }
              className={authInputClass(errors.identifier)}
            />
          </div>

          {errors.identifier && (
            <p id="identifier-error" className={authErrorClass} role="alert">
              {errors.identifier}
            </p>
          )}
        </div>

        <PasswordField
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          disabled={submitting}
          labelAction={
            <Link
              to="/forgot-password"
              state={forgotPasswordState}
              className={`text-xs ${authLinkClass}`}
            >
              Forgot password?
            </Link>
          }
        />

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
            state={location.state?.from ? { from: location.state.from } : null}
            className={authLinkClass}
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
