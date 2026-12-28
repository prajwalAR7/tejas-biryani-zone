import http from './apiClient';

export const cartOrderApi = {
  // Cart & Pricing
  quoteCart: (payload) => http.post('/api/cart/quote', payload),
  validateCart: (payload) => http.post('/api/cart/validate', payload),
  applyPromo: (payload) => http.post('/api/cart/apply-promo', payload),
  getChargesConfig: () => http.get('/api/cart/charges-config'),
  updateChargesConfig: (payload) => http.put('/api/cart/charges-config', payload),
  quickTestChocolate: () => http.post('/api/cart/quick-test-chocolate'),

  // Orders & Checkout
  createOrder: (payload) => http.post('/api/orders', payload),
  listOrders: (params = {}) => http.get('/api/orders', { params }),
  getOrderById: (id) => http.get(`/api/orders/${id}`),
  getOrderByCode: (orderCode) => http.get(`/api/orders/code/${encodeURIComponent(orderCode)}`),
  getOrdersByPhone: (phone) => http.get(`/api/orders/by-phone/${encodeURIComponent(phone)}`),
  cancelOrder: (id) => http.patch(`/api/orders/${id}/cancel`),
  repeatOrder: (id) => http.post(`/api/orders/${id}/repeat`),
  getReceipt: (id) => http.get(`/api/orders/${id}/receipt`),
  getOrderMonths: () => http.get('/api/orders/months'),
  deleteOrder: (id) => http.delete(`/api/orders/${id}`),
};
