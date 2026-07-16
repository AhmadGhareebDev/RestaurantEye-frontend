import api from "@/lib/axios";

export const login = (password) => api.post("/auth/login", { password });
export const changePassword = (oldPassword, newPassword) =>
  api.post("/auth/change-password", { oldPassword, newPassword });
