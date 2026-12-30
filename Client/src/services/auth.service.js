import api from "../lib/api";

const getResponseData = (response) => response.data?.data;

// LOGIN
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return getResponseData(response)?.user;
};

// REGISTER
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return getResponseData(response);
};

// VERIFY REGISTRATION OTP
export const verifyRegistrationOTP = async (credentials) => {
  const response = await api.post("/auth/verify-otp", credentials);
  return getResponseData(response);
};

// RESEND REGISTRATION OTP
export const resendRegistrationOTP = async (email) => {
  const response = await api.post("/auth/resend-otp", { email });
  return getResponseData(response);
};

// FORGOT PASSWORD (SEND RESET OTP)
export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

// RESET PASSWORD
export const resetPassword = async (payload) => {
  const response = await api.post("/auth/reset-password", payload);
  return response.data;
};

// GET CURRENT USER
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return getResponseData(response);
};

// UPDATE PROFILE
export const updateUserProfile = async (payload) => {
  const response = await api.patch("/auth/profile", payload);
  return getResponseData(response)?.user;
};

// CHANGE PASSWORD
export const changeUserPassword = async (payload) => {
  const response = await api.patch("/auth/change-password", payload);
  return response.data;
};

// REFRESH ACCESS TOKEN
export const refreshAccessToken = async () => {
  const response = await api.post("/auth/refresh-token", null, {
    _skipAuthRefresh: true,
  });
  return response.data;
};

// LOGOUT
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};
