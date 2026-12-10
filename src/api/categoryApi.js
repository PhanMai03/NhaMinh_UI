import axiosClient from './axiosClient';

export const categoryApi = {
  list: (onlyActive = false) =>
    axiosClient.get('/categories', { params: { onlyActive } }),
  save: (data, id = null) =>
    id ? axiosClient.put(`/categories/${id}`, data) : axiosClient.post('/categories', data),
  remove: (id) => axiosClient.delete(`/categories/${id}`),
};
