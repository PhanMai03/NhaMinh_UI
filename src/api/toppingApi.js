import axiosClient from './axiosClient';

export const toppingApi = {
  list: (onlyAvailable = false) =>
    axiosClient.get('/toppings', { params: { onlyAvailable } }),
  save: (data, id = null) =>
    id ? axiosClient.put(`/toppings/${id}`, data) : axiosClient.post('/toppings', data),
  remove: (id) => axiosClient.delete(`/toppings/${id}`),
};
