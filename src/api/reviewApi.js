import axiosClient from './axiosClient';

export const reviewApi = {
  create: (data) => axiosClient.post('/reviews', data),
  listByDrink: (drinkId) => axiosClient.get(`/reviews/drinks/${drinkId}`),
  listByOrder: (orderId) => axiosClient.get(`/reviews/orders/${orderId}`),
};
