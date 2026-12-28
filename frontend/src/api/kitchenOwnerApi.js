import http from './apiClient';

export const kitchenOwnerApi = {
  // Kitchen (KOT) & Handi
  getKotQueue: () => http.get('/api/kitchen/queue'),
  updateKotStatus: (id, kotStatus) => http.patch(`/api/kitchen/orders/${id}/status`, { kotStatus }),
  updatePrepTime: (id, estimatedPrepMinutes) =>
    http.patch(`/api/kitchen/orders/${id}/prep-time`, { estimatedPrepMinutes }),
  getHandiStatus: () => http.get('/api/kitchen/handi-status'),
  updateHandiStatus: (handiStatus, handiBannerNote) =>
    http.put('/api/kitchen/handi-status', { handiStatus, handiBannerNote }),
  getStoreHours: () => http.get('/api/kitchen/store-hours'),
  updateStoreHours: (payload) => http.put('/api/kitchen/store-hours', payload),
  getKitchenSummary: () => http.get('/api/kitchen/summary'),

  // Catering & Table Reservations
  estimateCatering: (payload) => http.post('/api/bookings/catering/estimate', payload),
  createCatering: (payload) => http.post('/api/bookings/catering', payload),
  listCatering: () => http.get('/api/bookings/catering'),
  updateCateringStatus: (id, status) => http.patch(`/api/bookings/catering/${id}/status`, { status }),
  createTableReservation: (payload) => http.post('/api/bookings/tables', payload),
  listTableReservations: (date) =>
    http.get('/api/bookings/tables', { params: date ? { date } : {} }),
  updateTableStatus: (id, status) => http.patch(`/api/bookings/tables/${id}/status`, { status }),
  deleteTableReservation: (id) => http.delete(`/api/bookings/tables/${id}`),

  // Owner & Health
  verifyPin: (pin) => http.post('/api/owner/auth/verify-pin', { pin }),
  getDashboardOverview: () => http.get('/api/owner/dashboard/overview'),
  getTopItems: (limit = 10) => http.get('/api/owner/analytics/top-items', { params: { limit } }),
  getPaymentBreakdown: () => http.get('/api/owner/analytics/payment-breakdown'),
  getOrderTypes: () => http.get('/api/owner/analytics/order-types'),
  getBranchInfo: () => http.get('/api/owner/branch-info'),
  getHealth: () => http.get('/api/health'),
};
