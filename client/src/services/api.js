import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Attach Bearer token fallback if present in sessionStorage
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('icacet_bearer_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
