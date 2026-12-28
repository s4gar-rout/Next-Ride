import api from "../lib/api";

export const getBusinessContact = async () => {
  const response = await api.get("/settings/contact");
  return response.data?.data?.bookingPhone || "";
};

export const getBusinessContactDetails = async (signal) => {
  const response = await api.get("/settings/contact", { signal });
  return {
    bookingPhone: response.data?.data?.bookingPhone || "",
    supportEmail: response.data?.data?.supportEmail || "",
  };
};

export const updateBusinessContact = async (bookingPhone) => {
  const response = await api.put("/settings/contact", { bookingPhone });
  return response.data?.data?.bookingPhone || "";
};

export const submitContactEnquiry = async (payload) => {
  const response = await api.post("/email/contact", payload);
  return response.data;
};
