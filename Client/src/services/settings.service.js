import api from "../lib/api";

export const getBusinessContact = async () => {
  const response = await api.get("/settings/contact");
  return response.data?.data?.bookingPhone || "";
};

export const updateBusinessContact = async (bookingPhone) => {
  const response = await api.put("/settings/contact", { bookingPhone });
  return response.data?.data?.bookingPhone || "";
};
