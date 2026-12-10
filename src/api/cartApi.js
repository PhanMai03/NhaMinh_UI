import axiosClient from './axiosClient';

export const cartApi = {
  get: () => axiosClient.get('/cart'),
  add: (data) => axiosClient.post('/cart', data),
  updateQuantity: (id, quantity) => axiosClient.patch(`/cart/${id}`, { quantity }),
  remove: (id) => axiosClient.delete(`/cart/${id}`),
  clear: () => axiosClient.delete('/cart'),
};
