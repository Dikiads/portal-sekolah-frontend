import axios from 'axios';

// Buat instance axios dengan base URL backend kamu
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://portal-sekolah-backend-production.up.railway.app/api/v1',
});

// Interceptor: Otomatis jalankan ini sebelum request dikirim
api.interceptors.request.use(
  (config) => {
    // Ambil token dari penyimpanan browser
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;