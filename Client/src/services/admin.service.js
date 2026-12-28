import api from "../lib/api";

export const getAdminStats = async () => {
  const response = await api.get("/admin/stats");
  return response.data?.data;
};

export const getAdminCars = async (params = {}) => {
  const response = await api.get("/cars", { params });
  return response.data?.data;
};

export const getAdminCarById = async (id) => {
  const response = await api.get(`/cars/${id}`);
  return response.data?.data;
};

export const createAdminCar = async (formData) => {
  const response = await api.post("/cars", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const updateAdminCar = async (id, formData) => {
  const response = await api.patch(`/cars/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const toggleAdminCarAvailability = async (id, isAvailable) => {
  const response = await api.patch(`/cars/${id}`, { isAvailable });
  return response.data?.data;
};

export const deleteAdminCar = async (id) => {
  const response = await api.delete(`/cars/${id}`);
  return response.data;
};

export const getAdminBookings = async (params = {}) => {
  const response = await api.get("/bookings", { params });
  return response.data?.data;
};

export const getAdminBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data?.data;
};

export const updateAdminBookingStatus = async (id, payload) => {
  const response = await api.patch(`/bookings/${id}/status`, payload);
  return response.data?.data;
};

export const getAdminLocalPackages = async () => {
  const response = await api.get("/local-packages/admin");
  return response.data?.data;
};

export const createAdminLocalPackage = async (formData) => {
  const response = await api.post("/local-packages", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const updateAdminLocalPackage = async (id, formData) => {
  const response = await api.patch(`/local-packages/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const deleteAdminLocalPackage = async (id) => {
  const response = await api.delete(`/local-packages/${id}`);
  return response.data;
};

export const getAdminTourPackages = async () => {
  const response = await api.get("/tour-packages");
  return response.data?.data;
};

export const createAdminTourPackage = async (formData) => {
  const response = await api.post("/tour-packages", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const updateAdminTourPackage = async (id, formData) => {
  const response = await api.patch(`/tour-packages/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data?.data;
};

export const deleteAdminTourPackage = async (id) => {
  const response = await api.delete(`/tour-packages/${id}`);
  return response.data;
};

export const getAdminIssues = async (params = {}) => {
  const response = await api.get("/issues/admin", { params });
  return response.data?.data;
};

export const getAdminIssueById = async (id) => {
  const response = await api.get(`/issues/admin/${encodeURIComponent(id)}`);
  return response.data?.data;
};

export const updateAdminIssue = async (id, payload) => {
  const response = await api.patch(`/issues/admin/${encodeURIComponent(id)}`, payload);
  return response.data?.data;
};
