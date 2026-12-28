import http from './apiClient';

export const authDeliveryApi = {
  // Auth
  register: (payload) => http.post('/api/auth/register', payload),
  login: (payload) => http.post('/api/auth/login', payload),
  me: () => http.get('/api/auth/me'),
  addAddress: (address) => http.post('/api/auth/me/addresses', { address }),
  getDeliveryBoys: () => http.get('/api/auth/users/delivery-boys'),

  // Manual Billing & Payment Verification
  createManualBill: (payload) => http.post('/api/billing/manual-bills', payload),
  verifyPayment: (orderId) => http.patch(`/api/payments/${orderId}/verify`),

  // Alerts & Delivery Tracking
  getLiveAlertsFeed: () => http.get('/api/alerts/live-feed'),
  markAlertRead: (orderId) => http.patch(`/api/alerts/${orderId}/read`),
  updateDeliveryStage: (orderId, payload) => http.patch(`/api/orders/${orderId}/delivery-stage`, payload),
  sendRiderLocation: (orderId, payload) => http.post(`/api/delivery/orders/${orderId}/location`, payload),
  getOrderTracking: (orderId) => http.get(`/api/delivery/orders/${orderId}/tracking`),
  getMyAssignedOrders: () => http.get('/api/delivery/my-orders'),
};
