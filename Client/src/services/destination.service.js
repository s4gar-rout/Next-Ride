import api from "../lib/api";

export const getDestinations = async (signal) => {
  const response = await api.get("/destinations", { signal });
  const destinations = response.data?.data?.destinations;

  if (!Array.isArray(destinations)) {
    throw new Error("Invalid destinations response received from server.");
  }

  return destinations;
};

export const getDestinationBySlug = async (slug, signal) => {
  const response = await api.get(
    `/destinations/${encodeURIComponent(slug)}`,
    { signal }
  );
  return response.data?.data;
};
