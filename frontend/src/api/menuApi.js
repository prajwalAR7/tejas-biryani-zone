import http from './apiClient';

export const menuApi = {
  list: (params = {}) => http.get('/api/menu', { params }),
  getCategories: () => http.get('/api/menu/categories'),
  getGrouped: () => http.get('/api/menu/grouped'),
  getTestItem: () => http.get('/api/menu/test-item'),
  getById: (id) => http.get(`/api/menu/${id}`),
  create: (payload) => http.post('/api/menu', payload),
  update: (id, payload) => http.put(`/api/menu/${id}`, payload),
  toggleAvailability: (id, available) =>
    http.patch(`/api/menu/${id}/availability`, available !== undefined ? { available } : {}),
  remove: (id) => http.delete(`/api/menu/${id}`),
};
