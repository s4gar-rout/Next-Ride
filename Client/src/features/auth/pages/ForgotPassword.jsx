import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import { forgotPassword } from "../../../services/auth.service";
import AuthAlert from "../components/AuthAlert";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import AuthShell from "../components/AuthShell";
import {
  EMAIL_REGEX,
  authIconClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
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
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const normalizedEmail = email.trim().toLowerCase();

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
    setSubmitting(true);
    submittingRef.current = true;

    try {
      await forgotPassword(normalizedEmail);
      notify.success(GENERIC_SENT_MESSAGE);
      navigate("/reset-password", {
        replace: true,
        state: {
          ...(location.state?.from ? { from: location.state.from } : {}),
          email: normalizedEmail,
          sent: true,
        },
      });
    } catch (error) {
      const mapped = mapBackendErrors(error, ["email"]);
      setEmailError(mapped.fieldErrors.email || "");
      setFormError(mapped.formError || "");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="mb-6">
        <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-[#2868C7] dark:text-[#80AFFF]">
          PASSWORD RECOVERY
        </p>

        <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--nex-text)]">
          Forgot your password?
        </h1>

        <p className="mt-1.5 text-sm leading-6 text-[var(--nex-text-muted)]">
          Enter your registered email address and we&apos;ll send you a 6-digit
          reset code.
        </p>
      </div>

      {formError && (
        <div className="mb-4">
          <AuthAlert variant="error" message={formError} />
        </div>
      )}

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

      <div className="mt-6 border-t border-[var(--nex-border)] pt-5 text-center">
        <p className="text-xs text-[var(--nex-text-muted)]">
          Remembered your password?{" "}
          <Link
            to="/login"
            state={location.state?.from ? { from: location.state.from } : null}
            className={authLinkClass}
          >
            Back to Login
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
