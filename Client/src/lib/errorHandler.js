const TECHNICAL_PATTERNS = [
  /ECONNREFUSED/i,
  /ENOTFOUND/i,
  /ETIMEDOUT/i,
  /Mongo/i,
  /Mongoose/i,
  /CastError/i,
  /ValidationError/i,
  /TypeError:/i,
  /ReferenceError:/i,
  /SyntaxError:/i,
  /Request failed with status code/i,
  /timeout of \d+ms exceeded/i,
  /Network Error/i,
  /ERR_NETWORK/i,
  /ERR_BAD_RESPONSE/i,
  /ECONNABORTED/i,
  /\bstack\s*trace\b/i,
  /at\s+\w+\s+\(/i,
  /https?:\/\/[^\s]+/i,
  /\b\d{1,3}(?:\.\d{1,3}){3}\b/,
];

const DEFAULT_FALLBACK = "Something went wrong. Please try again.";

export const isTechnicalMessage = (msg) => {
  if (!msg || typeof msg !== "string") return true;
  return TECHNICAL_PATTERNS.some((pattern) => pattern.test(msg));
};

export const sanitizeMessage = (msg, fallback = DEFAULT_FALLBACK) => {
  if (!msg || typeof msg !== "string") return fallback;
  const trimmed = msg.trim();
  if (!trimmed || isTechnicalMessage(trimmed)) {
    return fallback;
  }
  return trimmed;
};

export const extractFieldErrors = (error) => {
  const rawErrors = error?.response?.data?.errors;
  if (!Array.isArray(rawErrors) || rawErrors.length === 0) {
    return {};
  }

  return rawErrors.reduce((acc, item) => {
    if (item?.field && item?.message && !acc[item.field]) {
      acc[item.field] = sanitizeMessage(
        item.message,
        "Please enter a valid value."
      );
    }
    return acc;
  }, {});
};

export const classifyError = (error, fallback = DEFAULT_FALLBACK) => {
  if (!error) {
    return {
      category: "server",
      status: null,
      message: fallback,
      fieldErrors: {},
      isValidation: false,
    };
  }

  // Timeout
  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT" ||
    /timeout/i.test(error.message || "")
  ) {
    return {
      category: "timeout",
      status: null,
      message: "The request timed out. Please try again.",
      fieldErrors: {},
      isValidation: false,
    };
  }

  // Network disconnection (no response from server)
  if (!error.response && (error.request || error.code === "ERR_NETWORK")) {
    return {
      category: "network",
      status: null,
      message:
        "Unable to connect to the server. Check your internet connection and try again.",
      fieldErrors: {},
      isValidation: false,
    };
  }

  const status = error.response?.status ?? null;
  const serverMessage = error.response?.data?.message;
  const fieldErrors = extractFieldErrors(error);
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  // 5xx Server / Third-party errors
  if (status !== null && status >= 500) {
    return {
      category: "server",
      status,
      message: "We couldn't complete your request. Please try again shortly.",
      fieldErrors: {},
      isValidation: false,
    };
  }

  // 401 / 403 Auth errors
  if (status === 401 || status === 403) {
    return {
      category: "auth",
      status,
      message: sanitizeMessage(
        serverMessage,
        status === 401
          ? "Your session has expired. Please sign in again."
          : "You do not have permission to perform this action."
      ),
      fieldErrors: {},
      isValidation: false,
    };
  }

  // 429 Rate limit
  if (status === 429) {
    return {
      category: "business",
      status,
      message: sanitizeMessage(
        serverMessage,
        "Too many attempts. Please wait a moment and try again."
      ),
      fieldErrors: {},
      isValidation: false,
    };
  }

  // 400 / 422 Validation errors
  if ((status === 400 || status === 422) && hasFieldErrors) {
    return {
      category: "validation",
      status,
      message: sanitizeMessage(
        serverMessage,
        "Please check the highlighted fields."
      ),
      fieldErrors,
      isValidation: true,
    };
  }

  // 4xx Business-rule errors
  if (status !== null && status >= 400 && status < 500) {
    return {
      category: "business",
      status,
      message: sanitizeMessage(
        serverMessage,
        "Your request could not be processed. Please try again."
      ),
      fieldErrors,
      isValidation: false,
    };
  }

  // Fallback for unexpected client-side or unknown errors
  return {
    category: "server",
    status,
    message: sanitizeMessage(serverMessage || error.message, fallback),
    fieldErrors: {},
    isValidation: false,
  };
};

export const getSafeErrorMessage = (error, fallback = DEFAULT_FALLBACK) => {
  return classifyError(error, fallback).message;
};
