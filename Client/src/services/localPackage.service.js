
import api from "../lib/api";

export const getLocalPackages = async (params = {}, signal) => {
  const response = await api.get("/local-packages", {
    params,
    signal,
  });

  const packages = response.data?.data?.packages;

  if (!Array.isArray(packages)) {
    throw new Error(
      "Invalid local packages response received from server."
    );
  }

  return {
    packages,
    pagination: response.data.data.pagination,
  };
};

export const getLocalPackageById = async (id, signal) => {
  const response = await api.get(`/local-packages/${encodeURIComponent(id)}`, {
    signal,
  });

  return response.data?.data;
};
