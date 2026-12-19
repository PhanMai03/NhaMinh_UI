import axiosClient from './axiosClient';

export const bannerApi = {
  list: () => axiosClient.get('/banners'),
  listAdmin: () => axiosClient.get('/banners/admin'),
  create: (data) => axiosClient.post('/banners', data),
  update: (id, data) => axiosClient.put(`/banners/${id}`, data),
  setActive: (id, isActive) => axiosClient.patch(`/banners/${id}/active`, { isActive }),
  remove: (id) => axiosClient.delete(`/banners/${id}`),
};
