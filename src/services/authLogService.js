// src/services/authLogService.js
import api from "./api";

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getAuthLogs = async (params = {}) => {
  const response = await api.get("/auth-logs", {
    params,
    headers: getAuthHeaders(),
  });
  return response.data;
};

/**
 * បង្ខំឱ្យ User ចាកចេញពីប្រព័ន្ធ (Admin Force Logout)
 * @param {number|string} userId
 * @returns {Promise<object>}
 */
export const forceLogoutUser = async (userId) => {
  if (!userId) {
    throw new Error("Missing user ID for force logout");
  }
  const response = await api.post(`/users/${userId}/force-logoutuser`);
  return response.data;
};