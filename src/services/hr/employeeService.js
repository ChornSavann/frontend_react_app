

import api, { getAssetUrl } from '../api';

export const getEmployeePhotoUrl = getAssetUrl;
// ទាញបញ្ជីបុគ្គលិកទាំងអស់ (អាចបញ្ជូន params ដូចជា { search, dept_id, position_id, status })
export const getEmployees = async (params = {}) => {
    try {
        const res = await api.get("/hr/employees", { params });
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចទាញបញ្ជីបុគ្គលិក (Employees) បានទេ";
        throw new Error(message);
    }
};

// បង្កើតបុគ្គលិកថ្មី (គាំទ្រការ Upload រូបភាព photo តាម FormData)
export const createEmployee = async (payload) => {
    try {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== "") {
                formData.append(key, value);
            }
        });

        const res = await api.post("/hr/employees", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចបង្កើតបុគ្គលិកថ្មីបានទេ";
        throw new Error(message);
    }
};

// មើលព័ត៌មានលម្អិតបុគ្គលិកមួយរូប
export const getEmployeeById = async (id) => {
    try {
        const res = await api.get(`/hr/employees/${id}`);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចទាញព័ត៌មានបុគ្គលិកបានទេ";
        throw new Error(message);
    }
};

// កែប្រែព័ត៌មានបុគ្គលិក (ប្រើ POST + _method: PUT ដើម្បីឱ្យ Laravel ទទួល File photo បាន)
export const updateEmployee = async (id, payload) => {
    try {
        const formData = new FormData();
        formData.append("_method", "PUT");

        Object.entries(payload).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                formData.append(key, value);
            }
        });

        const res = await api.post(`/hr/employees/${id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចកែប្រែព័ត៌មានបុគ្គលិកបានទេ";
        throw new Error(message);
    }
};

// លុបបុគ្គលិក
export const deleteEmployee = async (id) => {
    try {
        const res = await api.delete(`/hr/employees/${id}`);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចលុបបុគ្គលិកបានទេ";
        throw new Error(message);
    }
};