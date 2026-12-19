import axiosClient from './axiosClient';

export const drinkApi = {
  list: ({ categoryId = null, keyword = '', onlyAvailable = false } = {}) =>
    axiosClient.get('/drinks', {
      params: {
        ...(categoryId ? { categoryId } : {}),
        ...(keyword?.trim() ? { keyword: keyword.trim() } : {}),
        onlyAvailable,
      },
    }),
  get: (id) => axiosClient.get(`/drinks/${id}`),
  save: (data, id = null) =>
    id ? axiosClient.put(`/drinks/${id}`, data) : axiosClient.post('/drinks', data),
  updateAvailability: (id, isAvailable) =>
    axiosClient.patch(`/drinks/${id}/availability`, { isAvailable }),
  remove: (id) => axiosClient.delete(`/drinks/${id}`),
};
