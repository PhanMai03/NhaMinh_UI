import axiosClient from './axiosClient';

export const adminApi = {
  dashboard: (params = {}) => axiosClient.get('/admin/dashboard', { params }),
  expenses: (params = {}) => axiosClient.get('/expenses', { params }),
  getExpense: (id) => axiosClient.get(`/expenses/${id}`),
  saveExpense: (data, id = null) =>
    id ? axiosClient.put(`/expenses/${id}`, data) : axiosClient.post('/expenses', data),
  removeExpense: (id) => axiosClient.delete(`/expenses/${id}`),
};
