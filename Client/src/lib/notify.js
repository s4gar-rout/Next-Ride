import toast from "react-hot-toast";
import { classifyError, sanitizeMessage } from "./errorHandler";

const RECENT_TOAST_WINDOW_MS = 2500;
const recentToasts = new Map();

const shouldSuppressDuplicate = (key) => {
  const now = Date.now();
  const lastShown = recentToasts.get(key);
  if (lastShown && now - lastShown < RECENT_TOAST_WINDOW_MS) {
    return true;
  }
  recentToasts.set(key, now);

  // Prune old entries
  if (recentToasts.size > 30) {
    for (const [k, ts] of recentToasts.entries()) {
      if (now - ts >= RECENT_TOAST_WINDOW_MS) {
        recentToasts.delete(k);
      }
    }
  }

  return false;
};

const BASE_STYLE = {
  fontFamily: '"Satoshi", sans-serif',
  fontSize: "0.875rem",
  fontWeight: 500,
  borderRadius: "12px",
  padding: "12px 16px",
  maxWidth: "400px",
  boxShadow: "0 12px 32px rgba(8, 32, 82, 0.16)",
};

export const notify = {
  success(message, options = {}) {
    const text = sanitizeMessage(message, "Action completed successfully.");
    const key = `success:${text}`;
    if (shouldSuppressDuplicate(key)) return;

    return toast.success(text, {
      id: options.id || key,
      duration: options.duration ?? 3500,
      style: {
        ...BASE_STYLE,
        background: "#082052",
        color: "#F8F0E5",
        border: "1px solid rgba(248, 240, 229, 0.18)",
        ...options.style,
      },
      iconTheme: {
        primary: "#F8F0E5",
        secondary: "#082052",
      },
      ...options,
    });
  },

  error(errorOrMessage, options = {}) {
    let text;
    if (typeof errorOrMessage === "string") {
      text = sanitizeMessage(errorOrMessage);
    } else {
      const classified = classifyError(errorOrMessage);
      if (classified.isValidation && !options.forceToast) {
        return;
      }
      text = classified.message;
    }

    const key = `error:${text}`;
    if (shouldSuppressDuplicate(key)) return;

    return toast.error(text, {
      id: options.id || key,
      duration: options.duration ?? 4500,
      style: {
        ...BASE_STYLE,
        background: "#FFFFFF",
        color: "#082052",
        border: "1px solid #DC2626",
        ...options.style,
      },
      iconTheme: {
        primary: "#DC2626",
        secondary: "#FFFFFF",
      },
      ...options,
    });
  },

  warning(message, options = {}) {
    const text = sanitizeMessage(message, "Please review and try again.");
    const key = `warning:${text}`;
    if (shouldSuppressDuplicate(key)) return;

    return toast(text, {
      id: options.id || key,
      duration: options.duration ?? 4000,
      icon: "⚠️",
      style: {
        ...BASE_STYLE,
        background: "#F8F0E5",
        color: "#082052",
        border: "1px solid rgba(8, 32, 82, 0.2)",
        ...options.style,
      },
      ...options,
    });
  },

  info(message, options = {}) {
    const text = sanitizeMessage(message, "");
    if (!text) return;
    const key = `info:${text}`;
    if (shouldSuppressDuplicate(key)) return;

    return toast(text, {
      id: options.id || key,
      duration: options.duration ?? 3500,
      style: {
        ...BASE_STYLE,
        background: "#FFFFFF",
        color: "#082052",
        border: "1px solid rgba(8, 32, 82, 0.14)",
        ...options.style,
      },
      ...options,
    });
  },
};

export default notify;
