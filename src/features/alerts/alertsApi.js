import api from "@/lib/axios";

// GET /api/v1/alerts/  — defaults to ACTIVE alerts if no status is passed
export const getAlerts = (status) =>
  api.get("/alerts/", { params: status ? { status } : {} });

// POST /api/v1/alerts/{alert_id}/resolve
export const resolveAlert = (alertId) => api.post(`/alerts/${alertId}/resolve`);
