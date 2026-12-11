// src/services/tableService.js
import api from './api';

export const listTables = async (params = {}) => {
  const res = await api.get('/tables', { params });
  return res.data;
};

export const createTable = async (payload) => {
  const res = await api.post('/tables', payload);
  return res.data;
};

export const updateTable = async (id, payload) => {
  const res = await api.put(`/tables/${id}`, payload);
  return res.data;
};

export const deleteTable = async (id) => {
  const res = await api.delete(`/tables/${id}`);
  return res.data;
};