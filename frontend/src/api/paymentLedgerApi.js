import http, { API_BASE_URL } from './apiClient';

export const paymentLedgerApi = {
  // Payments
  createRazorpayOrder: (orderId) => http.post('/api/payments/razorpay/create-order', { orderId }),
  verifyRazorpay: (payload) => http.post('/api/payments/razorpay/verify', payload),
  simulateSuccess: (orderId, paymentMode) =>
    http.post('/api/payments/simulate-success', { orderId, paymentMode }),
  confirmCashCounter: (orderId, paymentMode = 'CASH', referenceNote = '') =>
    http.post('/api/payments/cash-counter/confirm', { orderId, paymentMode, referenceNote }),
  getPaymentStatus: (orderId) => http.get(`/api/payments/${orderId}/status`),
  refundOrder: (orderId, reason) => http.post(`/api/payments/${orderId}/refund`, { reason }),
  sendWebhook: (payload) => http.post('/api/payments/webhook/razorpay', payload),

  // Month-Wise Ledger
  getLedgerMonths: () => http.get('/api/ledger/months'),
  getMonthEntries: (monthKey) => http.get(`/api/ledger/month/${encodeURIComponent(monthKey)}`),
  getMonthSummary: (monthKey) => http.get(`/api/ledger/month/${encodeURIComponent(monthKey)}/summary`),
  syncOrderToLedger: (orderId) => http.post(`/api/ledger/sync/${orderId}`),
  getYearlyBreakdown: (year) => http.get(`/api/ledger/yearly/${year}`),
  auditCheck: () => http.get('/api/ledger/audit-check'),

  // Download URLs
  getExportAllXlsxUrl: () => `${API_BASE_URL}/api/ledger/export/xlsx`,
  getExportMonthXlsxUrl: (monthKey) =>
    `${API_BASE_URL}/api/ledger/export/xlsx/${encodeURIComponent(monthKey)}`,
  getExportMonthCsvUrl: (monthKey) =>
    `${API_BASE_URL}/api/ledger/export/csv/${encodeURIComponent(monthKey)}`,
};
