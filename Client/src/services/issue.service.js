import api from "../lib/api";

export const ISSUE_CATEGORIES = [
  "Booking Issue",
  "Vehicle Issue",
  "Chauffeur Issue",
  "Payment or Pricing Query",
  "Website or Technical Issue",
  "Other",
];

export const submitIssueReport = async (formData, onUploadProgress) => {
  const response = await api.post("/issues", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });
  return response.data?.data;
};

export const getMyReports = async (params = {}, signal) => {
  const response = await api.get("/issues/my-reports", { params, signal });
  return response.data?.data;
};

export const getMyReportById = async (id, signal) => {
  const response = await api.get(
    `/issues/my-reports/${encodeURIComponent(id)}`,
    { signal }
  );
  return response.data?.data;
};
