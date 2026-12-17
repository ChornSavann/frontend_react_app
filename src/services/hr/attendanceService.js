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

export const getAttendanceLogs = async (params = {}) => {
    try {
        const res = await api.get("/hr/attendance-logs", { params });
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចទាញទិន្នន័យវត្តមានបានទេ");
    }
};

export const createAttendanceLog = async (payload) => {
    try {
        const res = await api.post("/hr/attendance-logs", payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកត់ត្រាវត្តមានបានទេ");
    }
};

export const updateAttendanceLog = async (id, payload) => {
    try {
        const res = await api.put(`/hr/attendance-logs/${id}`, payload);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចកែប្រែទិន្នន័យវត្តមានបានទេ");
    }
};

export const deleteAttendanceLog = async (id) => {
    try {
        const res = await api.delete(`/hr/attendance-logs/${id}`);
        return res.data;
    } catch (err) {
        extractError(err, "មិនអាចលុបទិន្នន័យវត្តមានបានទេ");
    }
};

export const checkInEmployee = async (payload) => {
    try {
        const res = await api.post("/hr/attendance-logs/check-in", payload);
        return res.data;
    } catch (err) {
        extractError(err, "បរាជ័យក្នុងការ Check-in");
    }
};

export const checkOutEmployee = async (payload) => {
    try {
        const res = await api.post("/hr/attendance-logs/check-out", payload);
        return res.data;
    } catch (err) {
        extractError(err, "បរាជ័យក្នុងការ Check-out");
    }
};