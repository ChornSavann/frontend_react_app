import api from "../api";

// ទាញយកបញ្ជីវេនធ្វើការទាំងអស់ (Shifts)
export const getShifts = async (params = {}) => {
  try {
    const res = await api.get("/hr/shifts", { params });
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "មិនអាចទាញទិន្នន័យវេនធ្វើការបានទេ"
    );
  }
};

// បង្កើតវេនធ្វើការថ្មី
export const createShift = async (data) => {
  try {
    const res = await api.post("/hr/shifts", data);
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "បង្កើតវេនធ្វើការថ្មីមិនបានជោគជ័យ"
    );
  }
};

// កែប្រែព័ត៌មានវេនធ្វើការ
export const updateShift = async (id, data) => {
  try {
    const res = await api.put(`/hr/shifts/${id}`, data);
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "កែប្រែព័ត៌មានវេនធ្វើការមិនបានជោគជ័យ"
    );
  }
};

// លុបវេនធ្វើការ
export const deleteShift = async (id) => {
  try {
    const res = await api.delete(`/hr/shifts/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "លុបវេនធ្វើការមិនបានជោគជ័យ"
    );
  }
};

// Alias ប្រសិនបើហៅតាមឈ្មោះដើម
export const getshitf = getShifts;