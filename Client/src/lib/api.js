import axios from "axios";

const SAFE_METHODS = new Set(["get", "head", "options"]);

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
  (error) => {
    if (error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    error.message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong. Please try again.";

    return Promise.reject(error);
  }
);

export default api;
