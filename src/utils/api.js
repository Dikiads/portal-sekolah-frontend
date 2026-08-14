import axios from 'axios';

// Buat instance axios dengan base URL backend kamu
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://portal-sekolah-backend-production.up.railway.app/api/v1',
});

// Interceptor: Otomatis jalankan ini sebelum request dikirim
api.interceptors.request.use(
  (config) => {
    // Ambil token dari penyimpanan browser[cite: 5]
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

// ⚡ CACHE INTERCEPTOR: Simpan memori untuk endpoint GET tertentu (misal: /classes)
const responseCache = new Map();

api.interceptors.response.use(
  (response) => {
    const { url, method } = response.config;
    
    // Jika method GET dan manggil endpoint kelas, simpan ke cache
    if (method === 'get' && url.includes('/classes')) {
      responseCache.set(url, response);
    }
    
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Override fungsi .get khusus untuk mengecek cache sebelum nembak ke server
const originalGet = api.get;
api.get = async (url, config) => {
  // Jika endpoint /classes dan sudah ada di cache memori, ambil langsung dari cache!
  if (url.includes('/classes') && responseCache.has(url)) {
    console.log('[CACHE HIT] Mengambil data kelas dari memori lokal:', url);
    return responseCache.get(url);
  }
  
  // Kalau belum ada, biarkan axios mengambil data terbaru ke server backend Railway
  const response = await originalGet(url, config);
  if (url.includes('/classes')) {
    responseCache.set(url, response);
  }
  return response;
};

export default api;