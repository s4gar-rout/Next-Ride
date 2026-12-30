import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import { forgotPassword } from "../../../services/auth.service";
import AuthAlert from "../components/AuthAlert";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import AuthShell from "../components/AuthShell";
import useCooldown from "../hooks/useCooldown";
import {
  EMAIL_REGEX,
  RESEND_COOLDOWN_SECONDS,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  extractRetryAfterSeconds,
  mapBackendErrors,
} from "../components/authStyles";

const GENERIC_SENT_MESSAGE =
  "If an account exists with this email, a password reset OTP has been sent.";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(
    typeof location.state?.email === "string" ? location.state.email : ""
  );
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const cooldown = useCooldown(0);

  const sendResetOtp = async (rawEmail) => {
    if (submittingRef.current) return;

    const normalizedEmail = rawEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setEmailError("Email address is required.");
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    setEmailError("");
    setFormError("");
    setNotice("");
    setSubmitting(true);
    submittingRef.current = true;

    try {
      const response = await forgotPassword(normalizedEmail);
      setSubmittedEmail(normalizedEmail);
      setSent(true);
      setNotice(response?.message || GENERIC_SENT_MESSAGE);
      notify.success(GENERIC_SENT_MESSAGE);
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      const mapped = mapBackendErrors(error, ["email"]);
      setEmailError(mapped.fieldErrors.email || "");
      setFormError(mapped.formError || "");

      if (error.response?.status === 429) {
        cooldown.start(extractRetryAfterSeconds(error));
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await sendResetOtp(email);
  };

  const handleResend = async () => {
    if (cooldown.isActive) return;
    await sendResetOtp(submittedEmail || email);
  };

  const handleProceedToReset = () => {
    navigate("/reset-password", {
      state: {
        ...(location.state?.from ? { from: location.state.from } : {}),
        email: submittedEmail || email.trim().toLowerCase(),
        sent: true,
      },
    });
  };

  return (
    <AuthShell>
      <div className="mb-6 pr-10">
        <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
          PASSWORD RECOVERY
        </p>

        <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
          {sent ? "Check your email" : "Forgot your password?"}
        </h1>

        <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
          {sent
            ? "Use the 6-digit verification code sent to your email to set a new password."
            : "Enter your registered email address and we'll send you a 6-digit reset code."}
        </p>
      </div>

      {notice && (
        <div className="mb-4">
          <AuthAlert variant="info" message={notice} />
        </div>
      )}

      {formError && (
        <div className="mb-4">
          <AuthAlert variant="error" message={formError} />
        </div>
      )}

      {!sent ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className={authLabelClass}>
              Email address
            </label>

            <div className="relative">
              <FiMail size={16} className={authIconClass} />

              <input
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={emailError || "Enter your registered email"}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError("");
                  setFormError("");
                }}
                disabled={submitting}
                title={emailError || undefined}
                aria-invalid={Boolean(emailError)}
                className={authInputClass(emailError)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`${authPrimaryButtonClass} mt-2 gap-2`}
          >
            {submitting && <Loader size="small" label="" />}
            <span>{submitting ? "SENDING CODE..." : "SEND RESET CODE"}</span>
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleProceedToReset}
            className={authPrimaryButtonClass}
          >
            ENTER RESET CODE
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={submitting || cooldown.isActive}
            className={`inline-flex w-full items-center justify-center gap-2 py-1.5 text-xs ${authLinkClass} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {submitting && <Loader size="small" label="" />}
            <span>
              {submitting
                ? "Sending..."
                : cooldown.isActive
                  ? `Resend code in ${cooldown.secondsLeft}s`
                  : "Resend reset code"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSent(false);
              setNotice("");
              setFormError("");
              setEmailError("");
            }}
            disabled={submitting}
            className="w-full py-1 text-xs font-medium text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)] disabled:opacity-50"
          >
            Use a different email address
          </button>
        </div>
      )}

      <div className="mt-6 border-t border-[var(--nex-border)] pt-5 text-center">
        <p className="text-xs text-[var(--nex-text-muted)]">
          Remembered your password?{" "}
          <Link
            to="/login"
            state={location.state?.from ? { from: location.state.from } : null}
            className={authLinkClass}
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
