
import api from "../lib/api";

export const getCars = async (params = {}, signal) => {
  const response = await api.get("/cars", {
    params,
    signal,
  });

  const cars = response.data?.data?.cars;

  if (!Array.isArray(cars)) {
    throw new Error("Invalid cars response received from server.");
  }

  return {
    cars,
    pagination: response.data.data.pagination,
  };
};
