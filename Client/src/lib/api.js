import axios from "axios";
import { classifyError } from "./errorHandler";

const SAFE_METHODS = new Set(["get", "head", "options"]);

const AUTH_REFRESH_EXCLUDED_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/verify-otp",
  "/auth/resend-otp",
  "/auth/refresh-token",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
];

let refreshPromise = null;
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
};

const isExcludedFromRefresh = (url = "") => {
  const path = String(url).split("?")[0].replace(/\/+$/, "").toLowerCase();
  return AUTH_REFRESH_EXCLUDED_PATHS.some((excluded) =>
    path.endsWith(excluded)
  );
};

const normalizeError = (error) => {
  const classified = classifyError(error);
  error.message = classified.message;
  error.fieldErrors = classified.fieldErrors;
  error.errorCategory = classified.category;
  error.isValidationError = classified.isValidation;
  return error;
};

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api/v1",
  timeout: 15000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const method = String(config.method || "get").toLowerCase();

  if (!SAFE_METHODS.has(method)) {
    config.headers = config.headers || {};
    config.headers["X-CSRF-Protection"] = "1";
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._skipAuthRefresh &&
      !isExcludedFromRefresh(originalRequest.url)
    ) {
      if (originalRequest._retry) {
        unauthorizedHandler?.();
        return Promise.reject(normalizeError(error));
      }

      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post("/auth/refresh-token", null, {
              _skipAuthRefresh: true,
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        await refreshPromise;
        return api(originalRequest);
      } catch (refreshError) {
        const refreshStatus = refreshError.response?.status;

        if (refreshStatus === 401 || refreshStatus === 403) {
          unauthorizedHandler?.();
        }

        return Promise.reject(normalizeError(refreshError));
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

export default api;
