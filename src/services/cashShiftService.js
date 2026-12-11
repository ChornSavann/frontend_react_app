
import api from "./api";

const extractData = (res) => {
  if (!res) return null;
  if (res.data?.data !== undefined) return res.data.data;
  if (res.data !== undefined) return res.data;
  return res;
};

/**
 * ទាញបញ្ជីប្រវត្តិបើក-បិទបញ្ជីទាំងអស់
 * @param {Object} params - ឧទាហរណ៍ { status: 'closed' }
 */
export const getCashShifts = async (params = {}) => {
  const res = await api.get("/shifts", { params });
  const list = extractData(res);
  return Array.isArray(list) ? list : [];
};

/**
 * ពិនិត្យវេនបញ្ជីដែលកំពុងបើក (open) បច្ចុប្បន្ន
 */
export const getCurrentCashShift = async () => {
  try {
    const res = await api.get("/shifts/current");
    return extractData(res) || null;
  } catch (err) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
};

/**
 * បើកបញ្ជីថ្មី
 * @param {{ opening_cash: number, note?: string }} payload
 */
export const openCashShift = async (payload) => {
  const res = await api.post("/shifts/open", {
    opening_cash: Number(payload?.opening_cash ?? 0),
    note: payload?.note?.trim() || null,
  });
  return extractData(res);
};

/**
 * បិទបញ្ជីវេន
 * @param {number|string} shiftId
 * @param {{ closing_cash: number, note?: string }} payload
 */
export const closeCashShift = async (shiftId, payload) => {
  const res = await api.post(`/shifts/${shiftId}/close`, {
    closing_cash: Number(payload?.closing_cash ?? 0),
    note: payload?.note?.trim() || null,
  });
  return extractData(res);
};

/**
 * កត់ Cash In / Cash Out ក្នុងវេនបញ្ជី
 * @param {number|string} shiftId
 * @param {{ type: 'in'|'out', amount: number, reason: string, note?: string }} payload
 */
export const recordShiftCashMovement = async (shiftId, payload) => {
  const res = await api.post(`/shifts/${shiftId}/cash-movement`, {
    type: payload?.type === "out" ? "out" : "in",
    amount: Number(payload?.amount ?? 0),
    reason: String(payload?.reason || "").trim(),
    note: payload?.note?.trim() || null,
  });
  return extractData(res);
};

export default {
  getCashShifts,
  getCurrentCashShift,
  openCashShift,
  closeCashShift,
  recordShiftCashMovement,
};