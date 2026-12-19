import axios from 'axios';

// On Vercel the API lives on the same domain at /api, so no URL is needed.
// VITE_API_BASE_URL is only for pointing the frontend at a different API host.
const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) config.headers.Authorization = `Bearer ${token}`; return config;
});

export default api;
