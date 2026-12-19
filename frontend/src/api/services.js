import api from './client.js';

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data.user),
  login: (data) => api.post('/auth/login', data).then((r) => r.data.user),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me').then((r) => r.data.user),
  updateProfile: (data) => api.put('/auth/profile', data).then((r) => r.data.user),
};

export const productApi = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  get: (idOrSlug) => api.get(`/products/${idOrSlug}`).then((r) => r.data.product),
  related: (id) => api.get(`/products/${id}/related`).then((r) => r.data.products),
};

export const categoryApi = {
  list: () => api.get('/categories').then((r) => r.data.categories),
};
