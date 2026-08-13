import api from "@/lib/axios";

export const getSettings = () => api.get("/v1/settings/");
export const getSettingsDetail = () => api.get("/v1/settings/detail");
export const updateSettings = (body) => api.put("/v1/settings/", body);
export const resetSettings = () => api.post("/v1/settings/reset");