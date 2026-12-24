import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API ?? '' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('jwt');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* The server's own message when there is one, otherwise the fallback. */
export const errorMessage = (err, fallback) => err.response?.data?.message ?? fallback;

export default api;
