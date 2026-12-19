import axios from 'axios';

// withCredentials lets the browser send/receive the httpOnly auth cookie.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Turn any failure into a readable message so components can just show `err.message`.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    error.message =
      error.response?.data?.message ||
      (error.request ? 'Cannot reach the server. Is the backend running?' : error.message);
    return Promise.reject(error);
  }
);

export default api;
