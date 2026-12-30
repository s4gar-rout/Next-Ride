import { classifyError } from "../../../lib/errorHandler";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
export const OTP_REGEX = /^\d{6}$/;
export const RESEND_COOLDOWN_SECONDS = 60;

export const authLabelClass =
  "mb-1.5 block text-xs font-semibold text-[var(--nex-text)]";

export const authIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]";

export const authToggleButtonClass =
  "absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nex-text-muted)] transition-colors hover:text-[var(--nex-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--nex-focus-ring)] disabled:pointer-events-none disabled:opacity-50";

export const authInputClass = (hasError) =>
  `h-11 w-full rounded-xl border bg-[var(--nex-input-bg)] pl-10 pr-4 text-sm font-medium text-[var(--nex-text)] outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${
    hasError
      ? "border-red-400/80 placeholder:text-red-400 focus:border-red-300 focus:ring-red-400/20"
      : "border-[var(--nex-input-border)] placeholder:text-[var(--nex-text-muted)] focus:border-[var(--nex-focus-ring)] focus:ring-[#80AFFF]/20"
  }`;

export const authPrimaryButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl border border-[var(--nex-text)] bg-[var(--nex-text)] px-4 text-xs font-extrabold tracking-[0.1em] text-[var(--nex-bg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] disabled:cursor-not-allowed disabled:opacity-55";

export const authSecondaryButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl border border-[var(--nex-border)] bg-transparent px-4 text-xs font-bold tracking-[0.06em] text-[var(--nex-text)] transition-colors hover:border-[var(--nex-focus-ring)] hover:bg-[var(--nex-hover-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50";

export const authLinkClass =
  "font-semibold text-[#2868C7] dark:text-[#80AFFF] transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] rounded-sm";

export const authErrorClass = "mt-1.5 text-xs font-medium text-[var(--nex-error)]";

export function validatePassword(password, label = "Password") {
  if (!password) {
    return `${label} is required.`;
  }

  if (password.length < 8) {
    return `${label} must be at least 8 characters.`;
  }

  if (new TextEncoder().encode(password).length > 72) {
    return `${label} cannot exceed 72 bytes.`;
  }

  return "";
}

export function extractRetryAfterSeconds(error, fallback = RESEND_COOLDOWN_SECONDS) {
  const retryAfter = Number(error?.response?.data?.retryAfter);
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.ceil(retryAfter);
  }
  return fallback;
}

export function mapBackendErrors(error, allowedFields = []) {
  const classified = classifyError(error);
  const fieldErrors = {};

  for (const [field, msg] of Object.entries(classified.fieldErrors)) {
    if (allowedFields.length === 0 || allowedFields.includes(field)) {
      fieldErrors[field] = msg;
    }
  }

  const formError =
    Object.keys(fieldErrors).length === 0 ? classified.message : "";

  return { fieldErrors, formError };
}

function isSafeRelativePath(value) {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\") &&
    !/^[a-zA-Z]+:/.test(value)
  );
}

export function resolveRedirectPath(requestedPath) {
  if (typeof requestedPath === "string") {
    return isSafeRelativePath(requestedPath) ? requestedPath : "/";
  }

  if (requestedPath?.pathname) {
    const candidate = `${requestedPath.pathname}${requestedPath.search || ""}${requestedPath.hash || ""}`;
    return isSafeRelativePath(candidate) ? candidate : "/";
  }

  return "/";
}
