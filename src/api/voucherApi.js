import axiosClient from './axiosClient';

export const voucherApi = {
  list: () => axiosClient.get('/vouchers'),
  create: (data) => axiosClient.post('/vouchers', data),
  update: (id, data) => axiosClient.put(`/vouchers/${id}`, data),
  remove: (id) => axiosClient.delete(`/vouchers/${id}`),
  validate: (code, orderAmount) => axiosClient.post('/vouchers/validate', { code, orderAmount }),
};
