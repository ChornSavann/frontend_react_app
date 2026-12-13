// src/services/productService.js
import api from './api';

export const listproduct = async () => {
    try {
        const response = await api.get('/products');
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'បរាជ័យក្នុងការទាញយកទិន្នន័យទំនិញ' };
    }
};


export const getProductById = async (id) => {
    try {
        const response = await api.get(`/products/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'រកមិនឃើញទំនិញនេះទេ' };
    }
};


export const createProduct = async (formData) => {
    try {
        const response = await api.post('/products', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'បរាជ័យក្នុងការបង្កើតទំនិញថ្មី' };
    }
};
export const getCategories = async () => {
    try {
        const response = await api.get('/categories');
        return response.data?.data || response.data || [];
    } catch {
        return [];
    }
};

export const getBrands = async () => {
    try {
        const response = await api.get('/brands');
        return response.data?.data || response.data || [];
    } catch {
        return [];
    }
};

export const getUnits = async () => {
    try {
        const response = await api.get('/units');
        return response.data?.data || response.data || [];
    } catch {
        return [];
    }
};

export const updateProduct = async (id, formData) => {
    try {

        const response = await api.post(`/products/${id}?_method=POST`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'បរាជ័យក្នុងការកែប្រែទំនិញ' };
    }
};


export const deleteProduct = async (id) => {
    try {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'បរាជ័យក្នុងការលុបទំនិញ' };
    }
};

export const lowStockProducts = async (params = {}) => {
    try {
        const response = await api.get("/products/lowstock", { params });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'បរាជ័យក្នុងការទាញយកទិន្នន័យទំនិញដែលស្តុកទាប' };
    }
};
