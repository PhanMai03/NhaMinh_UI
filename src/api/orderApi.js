import axiosClient from './axiosClient';

export const orderApi = {
  create: (data) => axiosClient.post('/orders', data),
  myOrders: () => axiosClient.get('/orders/my'),
  listAll: (status = '') =>
    axiosClient.get('/orders', { params: status ? { status } : {} }),
  getById: (id) => axiosClient.get(`/orders/${id}`),
  updateStatus: (id, data) => axiosClient.patch(`/orders/${id}/status`, data),
};
