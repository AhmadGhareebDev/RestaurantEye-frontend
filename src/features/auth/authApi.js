import api from "@/lib/axios";

export const login = (email, password) =>
  api.post("/v1/auth/login", { email, password });

export const getMe = () => api.get("/v1/auth/me");

export const logout = () => api.post("/v1/auth/logout");

export const requestOtp = (email) =>
  api.post("/v1/auth/password/request-otp", { email });

export const resetPassword = (email, otp, newPassword) =>
  api.post("/v1/auth/password/reset", {
    email,
    otp,
    new_password: newPassword,
  });
