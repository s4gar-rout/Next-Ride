import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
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
import AuthModeToggle from "../components/AuthModeToggle";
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
  authSecondaryButtonClass,
  extractRetryAfterSeconds,
  mapBackendErrors,
  resolveRedirectPath,
  validatePassword,
} from "../components/authStyles";

const initialRegisterForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function AuthPage() {
  const { login, isAuthenticated, loading, setAuthenticatedUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mode = location.pathname === "/register" ? "register" : "login";
  const [otpStep, setOtpStep] = useState(false);

  // Login form state
  const [loginData, setLoginData] = useState({
    identifier:
      typeof location.state?.email === "string" ? location.state.email : "",
    password: "",
  });
  const [loginErrors, setLoginErrors] = useState({});

  // Register form state
  const [regData, setRegData] = useState(initialRegisterForm);
  const [regErrors, setRegErrors] = useState({});

  // OTP state
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [emailForVerification, setEmailForVerification] = useState("");

  // Shared UI state
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState(
    typeof location.state?.notice === "string" ? location.state.notice : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const submittingRef = useRef(false);
  const resendingRef = useRef(false);
  const prevModeRef = useRef(mode);
  const headerRef = useRef(null);
  const formPanelRef = useRef(null);

  useLayoutEffect(() => {
    if (otpStep) return undefined;
    const prevMode = prevModeRef.current;
    prevModeRef.current = mode;
    if (prevMode === mode) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const direction = mode === "register" ? 1 : -1;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0.35, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            ease: "power2.out",
            clearProps: "opacity,transform",
          }
        );
      }
      if (formPanelRef.current) {
        gsap.fromTo(
          formPanelRef.current,
          { opacity: 0, x: direction * 22 },
          {
            opacity: 1,
            x: 0,
            duration: 0.38,
            ease: "power3.out",
            clearProps: "opacity,transform",
          }
        );
      }
    });

    return () => ctx.revert();
  }, [mode, otpStep]);

  const cooldown = useCooldown(0);
  const redirectTo = resolveRedirectPath(location.state?.from);

  const switchMode = (nextMode) => {
    if (nextMode === mode || submittingRef.current) return;
    setOtpStep(false);
    setFormError("");
    setNotice("");
    setLoginErrors({});
    setRegErrors({});
    setOtpError("");
    navigate(nextMode === "register" ? "/register" : "/login", {
      replace: true,
      state: location.state,
    });
  };

  const trimmedIdentifier = loginData.identifier.trim();
  const forgotPasswordState = {
    ...(location.state?.from ? { from: location.state.from } : {}),
    ...(EMAIL_REGEX.test(trimmedIdentifier)
      ? { email: trimmedIdentifier.toLowerCase() }
      : {}),
  };

  // Login handlers
  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    setLoginErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const identifier = loginData.identifier.trim();
    const password = loginData.password;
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
      setLoginErrors(newErrors);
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
      navigate(redirectTo, { replace: true });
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

  // Registration handlers
  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setRegData((prev) => ({ ...prev, [name]: nextValue }));
    setRegErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  const validateRegisterForm = () => {
    const newErrors = {};
    const name = regData.name.trim();
    const email = regData.email.trim();
    const phone = regData.phone.trim();
    const { password, confirmPassword } = regData;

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

    setRegErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setNotice("");
    setFormError("");

    if (!validateRegisterForm()) return;

    setSubmitting(true);
    submittingRef.current = true;

    try {
      const payload = {
        name: regData.name.trim(),
        email: regData.email.trim().toLowerCase(),
        phone: regData.phone.trim(),
        password: regData.password,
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
      setRegErrors(mapped.fieldErrors);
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
        setOtpStep(false);
        setLoginData((prev) => ({ ...prev, identifier: emailForVerification }));
        setNotice("Email verified successfully. Please sign in to continue.");
        navigate("/login", { replace: true, state: location.state });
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

  const isLogin = mode === "login";

  return (
    <AuthShell>
      {!otpStep ? (
        <>
          {/* Animated Segmented Toggle Slider */}
          <div className="mb-6">
            <AuthModeToggle mode={mode} onChange={switchMode} />
          </div>

          {/* Dynamic Header */}
          <div ref={headerRef} className="mb-5">
            <p className="mb-1.5 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
              {isLogin ? "WELCOME BACK" : "GET STARTED"}
            </p>
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
              {isLogin ? "Login to your account" : "Create your account"}
            </h1>
            <p className="mt-1 text-sm leading-6 text-[var(--nex-text-muted)]">
              {isLogin
                ? "Enter your details to continue your journey."
                : "Join NEXTRIDES and make every journey comfortable."}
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

          {/* Smooth Directional Form Transition */}
          <div ref={formPanelRef} className="overflow-hidden">
            {isLogin ? (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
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
                      placeholder={
                        loginErrors.identifier ||
                        "Email or 10-digit mobile number"
                      }
                      value={loginData.identifier}
                      onChange={handleLoginChange}
                      disabled={submitting}
                      title={loginErrors.identifier || undefined}
                      aria-invalid={Boolean(loginErrors.identifier)}
                      className={authInputClass(loginErrors.identifier)}
                    />
                  </div>
                </div>

                <PasswordField
                  id="login-password"
                  name="password"
                  label="Password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  error={loginErrors.password}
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
                  className={`${authPrimaryButtonClass} mt-2 gap-2`}
                >
                  {submitting && <Loader size="small" label="" />}
                  <span>{submitting ? "LOGGING IN..." : "LOGIN"}</span>
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleRegisterSubmit}
                noValidate
                className="space-y-3.5"
              >
                <div>
                  <label htmlFor="reg-name" className={authLabelClass}>
                    Full name
                  </label>
                  <div className="relative">
                    <FiUser size={16} className={authIconClass} />
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder={regErrors.name || "Enter your full name"}
                      value={regData.name}
                      onChange={handleRegisterChange}
                      disabled={submitting}
                      title={regErrors.name || undefined}
                      aria-invalid={Boolean(regErrors.name)}
                      className={authInputClass(regErrors.name)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className={authLabelClass}>
                    Email address
                  </label>
                  <div className="relative">
                    <FiMail size={16} className={authIconClass} />
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder={regErrors.email || "you@example.com"}
                      value={regData.email}
                      onChange={handleRegisterChange}
                      disabled={submitting}
                      title={regErrors.email || undefined}
                      aria-invalid={Boolean(regErrors.email)}
                      className={authInputClass(regErrors.email)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-phone" className={authLabelClass}>
                    Indian phone number
                  </label>
                  <div className="relative">
                    <FiPhone size={16} className={authIconClass} />
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder={
                        regErrors.phone || "10-digit mobile number"
                      }
                      value={regData.phone}
                      onChange={handleRegisterChange}
                      disabled={submitting}
                      title={regErrors.phone || undefined}
                      aria-invalid={Boolean(regErrors.phone)}
                      className={authInputClass(regErrors.phone)}
                    />
                  </div>
                </div>

                <PasswordField
                  id="reg-password"
                  name="password"
                  label="Password"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  value={regData.password}
                  onChange={handleRegisterChange}
                  error={regErrors.password}
                  disabled={submitting}
                />

                <PasswordField
                  id="reg-confirm-password"
                  name="confirmPassword"
                  label="Confirm password"
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={regData.confirmPassword}
                  onChange={handleRegisterChange}
                  error={regErrors.confirmPassword}
                  disabled={submitting}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className={`${authPrimaryButtonClass} mt-2 gap-2`}
                >
                  {submitting && <Loader size="small" label="" />}
                  <span>
                    {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 pr-10">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2868C7]/20 bg-[#2868C7]/10 text-[#2868C7] dark:border-[#80AFFF]/25 dark:bg-[#80AFFF]/15 dark:text-[#80AFFF]">
              <FiShield size={18} />
            </div>

            <p className="mb-1.5 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
              EMAIL VERIFICATION
            </p>

            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
              Verify your email
            </h1>

            <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
              Enter the 6-digit code sent to{" "}
              <span className="font-semibold text-[var(--nex-text)]">
                {emailForVerification}
              </span>
              .
            </p>
          </div>

          {notice && (
            <div className="mb-4">
              <AuthAlert variant="success" message={notice} />
            </div>
          )}

          {otpError && (
            <div className="mb-4">
              <AuthAlert variant="error" message={otpError} />
            </div>
          )}

          <form onSubmit={handleVerifyOTP} noValidate className="space-y-4">
            <div>
              <label htmlFor="otp" className={authLabelClass}>
                6-digit verification code
              </label>

              <OtpInput
                id="otp"
                value={otp}
                onChange={(value) => {
                  setOtp(value);
                  setOtpError("");
                }}
                hasError={Boolean(otpError)}
                disabled={submitting}
              />
            </div>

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
              onClick={handleResendOTP}
              disabled={resending || submitting || cooldown.isActive}
              className={`${authSecondaryButtonClass} gap-2`}
            >
              {resending && <Loader size="small" label="" />}
              <span>
                {resending
                  ? "SENDING CODE..."
                  : cooldown.isActive
                    ? `RESEND CODE IN ${cooldown.secondsLeft}S`
                    : "RESEND CODE"}
              </span>
            </button>
          </form>

          <div className="mt-6 border-t border-[var(--nex-border)] pt-5 text-center">
            <button
              type="button"
              onClick={() => {
                setOtpStep(false);
                setOtp("");
                setOtpError("");
                setNotice("");
              }}
              className={`text-xs ${authLinkClass}`}
            >
              Edit registration details
            </button>
          </div>
        </>
      )}
    </AuthShell>
  );
}
