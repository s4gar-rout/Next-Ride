export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
export const OTP_REGEX = /^\d{6}$/;
export const RESEND_COOLDOWN_SECONDS = 60;

export const authLabelClass =
  "mb-1.5 block text-xs font-semibold text-[#F8F0E5]/90";

export const authIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45";

export const authToggleButtonClass =
  "absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/50 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF] disabled:pointer-events-none disabled:opacity-50";

export const authInputClass = (hasError) =>
  `h-11 w-full rounded-xl border bg-[#06132F] pl-10 pr-4 text-sm font-medium text-white outline-none transition-colors placeholder:text-white/40 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${
    hasError
      ? "border-red-400/75 focus:border-red-300 focus:ring-red-400/20"
      : "border-white/15 focus:border-[#80AFFF] focus:ring-[#80AFFF]/20"
  }`;

export const authPrimaryButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl border border-[#F8F0E5] bg-[#F8F0E5] px-4 text-xs font-extrabold tracking-[0.1em] text-[#082052] transition-colors hover:border-white hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-55";

export const authSecondaryButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl border border-white/20 bg-transparent px-4 text-xs font-bold tracking-[0.06em] text-[#F8F0E5] transition-colors hover:border-[#80AFFF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-50";

export const authLinkClass =
  "font-semibold text-[#80AFFF] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] rounded-sm";

export const authErrorClass = "mt-1.5 text-xs font-medium text-red-300";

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
  const fieldErrors = {};
  const list = error?.response?.data?.errors;

  if (Array.isArray(list) && list.length > 0) {
    for (const item of list) {
      if (
        item?.field &&
        item?.message &&
        (allowedFields.length === 0 || allowedFields.includes(item.field))
      ) {
        if (!fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
  }

  const formError =
    Object.keys(fieldErrors).length === 0
      ? error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again."
      : "";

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
