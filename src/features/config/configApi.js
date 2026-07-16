import api from "@/lib/axios";

export const saveZonesConfig = (config) => api.post("/config/zones", config);
export const getZonesConfig = () => api.get("/config/zones");
