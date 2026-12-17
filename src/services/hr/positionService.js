import api from "../api";

export const getPositions = async (params = {}) => {
    try {
        const res = await api.get("/hr/positions", { params });
        return res.data;
    } catch (error) {
        throw new Error(
            error.response?.data?.message || "មិនអាចទាញទិន្នន័យមុខតំណែងបានទេ"
        );
    }
};


export const createPosition = async (data) => {
    try {
        const res = await api.post("/hr/positions", data);
        return res.data;
    } catch (error) {
        throw new Error(
            error.response?.data?.message || "បង្កើតមុខតំណែងថ្មីមិនបានជោគជ័យ"
        );
    }
};


export const updatePosition = async (id, data) => {
    try {
        const res = await api.put(`/hr/positions/${id}`, data);
        return res.data;
    } catch (error) {
        throw new Error(
            error.response?.data?.message || "កែប្រែព័ត៌មានមុខតំណែងមិនបានជោគជ័យ"
        );
    }
};


export const deletePosition = async (id) => {
    try {
        const res = await api.delete(`/hr/positions/${id}`);
        return res.data;
    } catch (error) {
        throw new Error(
            error.response?.data?.message || "លុបមុខតំណែងមិនបានជោគជ័យ"
        );
    }
};