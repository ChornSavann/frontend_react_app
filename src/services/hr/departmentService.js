import api from "../api";


export const getDepartments = async (params = {}) => {
    try {
        const res = await api.get("/hr/departments", { params });
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចទាញបញ្ជីផ្នែក (Departments) បានទេ";
        throw new Error(message);
    }
};


export const createDepartment = async (payload) => {
    try {
        const res = await api.post("/hr/departments", payload);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចបង្កើតផ្នែក (Department) ថ្មីបានទេ";
        throw new Error(message);
    }
};


export const getDepartmentById = async (id) => {
    try {
        const res = await api.get(`/hr/departments/${id}`);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចទាញព័ត៌មានផ្នែក (Department) បានទេ";
        throw new Error(message);
    }
};


export const updateDepartment = async (id, payload) => {
    try {
        const res = await api.put(`/hr/departments/${id}`, payload);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចកែប្រែផ្នែក (Department) បានទេ";
        throw new Error(message);
    }
};


export const deleteDepartment = async (id) => {
    try {
        const res = await api.delete(`/hr/departments/${id}`);
        return res.data;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "មិនអាចលុបផ្នែក (Department) បានទេ";
        throw new Error(message);
    }
};