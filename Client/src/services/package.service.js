
import api from "../lib/api";

export const getTourPackages = async (params = {}, signal) => {
  const response = await api.get("/tour-packages", {
    params,
    signal,
  });

  const packages = response.data?.data?.packages;

  if (!Array.isArray(packages)) {
    throw new Error(
      "Invalid tour packages response received from server."
    );
  }

  return {
    packages,
    pagination: response.data.data.pagination,
  };
};

export const getTourPackageById = async (id, signal) => {
  const response = await api.get(`/tour-packages/${encodeURIComponent(id)}`, {
    signal,
  });

  return response.data?.data;
};
