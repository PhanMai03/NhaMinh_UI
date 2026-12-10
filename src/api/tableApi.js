import axiosClient from './axiosClient';

export const tableApi = {
  list: (onlyActive = false) =>
    axiosClient.get('/tables', { params: { onlyActive } }),
  save: (data, id = null) =>
    id ? axiosClient.put(`/tables/${id}`, data) : axiosClient.post('/tables', data),
  updateStatus: (id, status) =>
    axiosClient.patch(`/tables/${id}/status`, null, { params: { status } }),
  remove: (id) => axiosClient.delete(`/tables/${id}`),
};
