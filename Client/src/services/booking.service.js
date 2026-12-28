import api from "../lib/api";

export const estimateBookingPrice = async (payload, signal) => {
  const response = await api.post("/bookings/estimate", payload, { signal });
  return response.data?.data;
};

export const createBooking = async (payload) => {
  const response = await api.post("/bookings", payload);
  return response.data?.data;
};

export const getMyBookings = async (params = {}, signal) => {
  const response = await api.get("/bookings/my-bookings", {
    params,
    signal,
  });
  return response.data?.data;
};

export const getBookingById = async (id, signal) => {
  const response = await api.get(`/bookings/${encodeURIComponent(id)}`, {
    signal,
  });
  return response.data?.data;
};

export const cancelBooking = async (id) => {
  const response = await api.patch(`/bookings/${encodeURIComponent(id)}/cancel`);
  return response.data?.data;
};
