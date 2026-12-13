import api from "./api";

const handleApiError = (error, fallbackMessage) => {
    const data = error?.response?.data;
    if (data && typeof data === "object") {
        throw { status: error?.response?.status, ...data };
    }
    throw { status: error?.response?.status, message: fallbackMessage };
};

const getAuthConfig = (extraConfig = {}) => {
    const token =
        localStorage.getItem("token") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("jwt_token") ||
        localStorage.getItem("auth_token");

    if (!token) return extraConfig;

    return {
        ...extraConfig,
        headers: {
            ...(extraConfig.headers || {}),
            Authorization: `Bearer ${token}`,
        },
    };
};

export const getBankAccounts = async (params = {}) => {
    try {
        const response = await api.get("/bank-accounts", getAuthConfig({ params }));
        return response.data;
    } catch (error) {
        handleApiError(error, "បរាជ័យក្នុងការទាញយកគណនីធនាគារ");
    }
};

export const createBankAccount = async (payload) => {
    try {
        const response = await api.post("/bank-accounts", payload, getAuthConfig());
        return response.data;
    } catch (error) {
        handleApiError(error, "បរាជ័យក្នុងការបង្កើតគណនីធនាគារថ្មី");
    }
};

export const updateBankAccount = async (id, payload) => {
    try {
        const response = await api.put(
            `/bank-accounts/${id}`,
            payload,
            getAuthConfig(),
        );
        return response.data;
    } catch (error) {
        handleApiError(error, "បរាជ័យក្នុងការកែប្រែគណនីធនាគារ");
    }
};

export const deleteBankAccount = async (id) => {
    try {
        const response = await api.delete(`/bank-accounts/${id}`, getAuthConfig());
        return response.data;
    } catch (error) {
        handleApiError(error, "បរាជ័យក្នុងការលុបគណនីធនាគារ");
    }
};

// Optional alias បើមាន component ចាស់ហៅ getbank
export const getbank = async (params = {}) => {
    const data = await getBankAccounts(params);
    const list = data?.data ?? data ?? [];
    return Array.isArray(list) ? list : [];
};