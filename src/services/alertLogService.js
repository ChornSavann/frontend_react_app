import api from "./api";

export const getAlertLogs = async () => {
  try {
    const response = await api.get("/auth/alert-logs");
    const raw = response?.data;

    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.data)) return raw.data;
    if (Array.isArray(raw?.data?.data)) return raw.data.data;
    return [];
  } catch (error) {
    throw error?.response?.data || { message: "មិនអាចទាញទិន្នន័យ Alert Logs បានទេ" };
  }
};