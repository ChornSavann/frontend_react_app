import api from "../api";

const extractError = (err, fallback) => {
    const message =
        err?.response?.data?.message ||
        (err?.response?.data?.errors
            ? Object.values(err.response.data.errors).flat().join(" ")
            : null) ||
        err?.message ||
        fallback;
    throw new Error(message);
};

// ================= LEAVE REQUESTS =================
export const getLeaveRequests = async (params = {}) => {
    try {
        const res = await api.get("/hr/leave-requests", { params });
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចទាញទិន្នន័យសំណើសុំច្បាប់បានទេ");
    }
};

export const createLeaveRequest = async (payload) => {
    try {
        const res = await api.post("/hr/leave-requests", payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចដាក់សំណើសុំច្បាប់បានទេ");
    }
};

export const updateLeaveRequest = async (id, payload) => {
    try {
        const res = await api.put(`/hr/leave-requests/${id}`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកែប្រែសំណើសុំច្បាប់បានទេ");
    }
};

export const approveLeaveRequest = async (id, payload = {}) => {
    try {
        const res = await api.post(`/hr/leave-requests/${id}/approve`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចអនុម័តសំណើសុំច្បាប់បានទេ");
    }
};

export const rejectLeaveRequest = async (id, payload = {}) => {
    try {
        const res = await api.post(`/hr/leave-requests/${id}/reject`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចបដិសេធសំណើសុំច្បាប់បានទេ");
    }
};

export const deleteLeaveRequest = async (id) => {
    try {
        const res = await api.delete(`/hr/leave-requests/${id}`);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចលុបសំណើសុំច្បាប់បានទេ");
    }
};

// ================= LEAVE BALANCES =================
export const getLeaveBalances = async (params = {}) => {
    try {
        const res = await api.get("/hr/leave-balances", { params });
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចទាញទិន្នន័យសមតុល្យច្បាប់បានទេ");
    }
};

export const createLeaveBalance = async (payload) => {
    try {
        const res = await api.post("/hr/leave-balances", payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកំណត់សមតុល្យច្បាប់បានទេ");
    }
};

export const updateLeaveBalance = async (id, payload) => {
    try {
        const res = await api.put(`/hr/leave-balances/${id}`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកែប្រែសមតុល្យច្បាប់បានទេ");
    }
};

export const deleteLeaveBalance = async (id) => {
    try {
        const res = await api.delete(`/hr/leave-balances/${id}`);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចលុបសមតុល្យច្បាប់បានទេ");
    }
};

// ================= PUBLIC HOLIDAYS (PH) =================
export const getPublicHolidays = async (params = {}) => {
    try {
        const res = await api.get("/hr/public-holidays", { params });
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចទាញទិន្នន័យថ្ងៃបុណ្យជាតិបានទេ");
    }
};

export const createPublicHoliday = async (payload) => {
    try {
        const res = await api.post("/hr/public-holidays", payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចបន្ថែមថ្ងៃបុណ្យជាតិបានទេ");
    }
};

export const updatePublicHoliday = async (id, payload) => {
    try {
        const res = await api.put(`/hr/public-holidays/${id}`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកែប្រែថ្ងៃបុណ្យជាតិបានទេ");
    }
};

export const deletePublicHoliday = async (id) => {
    try {
        const res = await api.delete(`/hr/public-holidays/${id}`);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចលុបថ្ងៃបុណ្យជាតិបានទេ");
    }
};