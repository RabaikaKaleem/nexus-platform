import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL,
  withCredentials: true,
});

let accessToken = localStorage.getItem('accessToken') || null;

export const setAccessToken = (t) => {
  accessToken = t;
  if (t) localStorage.setItem('accessToken', t);
  else localStorage.removeItem('accessToken');
};
export const getAccessToken = () => accessToken;

api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  return cfg;
});

let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && original && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      refreshing =
        refreshing ||
        api.post('/api/auth/refresh').then((r) => {
          setAccessToken(r.data.accessToken);
          refreshing = null;
        }).catch((e) => { refreshing = null; throw e; });
      try {
        await refreshing;
        original.headers.Authorization = `Bearer ${getAccessToken()}`;
        return api(original);
      } catch {
        setAccessToken(null);
        if (typeof window !== 'undefined') window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
