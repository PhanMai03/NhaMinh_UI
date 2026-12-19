import axiosClient from './axiosClient';

export const orderApi = {
  create: (data) => axiosClient.post('/orders', data),
  myOrders: () => axiosClient.get('/orders/my'),
  listAll: (status = '') =>
    axiosClient.get('/orders', { params: status ? { status } : {} }),
  getById: (id) => axiosClient.get(`/orders/${id}`),
  updateStatus: (id, data) => axiosClient.patch(`/orders/${id}/status`, data),
  moveTable: (id, tableId) => axiosClient.patch(`/orders/${id}/table`, { tableId }),
  updateItem: (orderId, itemId, data) => axiosClient.patch(`/orders/${orderId}/items/${itemId}`, data),
  merge: (sourceOrderId, targetOrderId) => axiosClient.post(`/orders/${sourceOrderId}/merge`, { targetOrderId }),
  splitItem: (orderId, itemId, data) => axiosClient.post(`/orders/${orderId}/items/${itemId}/split`, data),
  cancelItemQuantity: (orderId, itemId, quantity = 1) => axiosClient.post(`/orders/${orderId}/items/${itemId}/cancel`, { quantity }),
  printBill: (id) => axiosClient.get(`/orders/${id}/print/bill`),
  printCupLabels: (id) => axiosClient.get(`/orders/${id}/print/cup-labels`),
};
