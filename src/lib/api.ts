import axios from 'axios';

const envBase = import.meta.env.VITE_API_URL as string | undefined;
const baseURL = import.meta.env.DEV ? (envBase || '/api/v1') : '/api/v1';

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

let isRefreshing = false;
let pending: Array<(ok: boolean) => void> = [];

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/login') && !original.url?.includes('/auth/refresh')) {
      if (isRefreshing) {
        await new Promise<boolean>((resolve) => pending.push(resolve));
        original._retry = true;
        return api(original);
      }
      original._retry = true;
      isRefreshing = true;
      try {
        await api.post('/auth/refresh');
        pending.forEach((cb) => cb(true));
        pending = [];
        return api(original);
      } catch {
        pending.forEach((cb) => cb(false));
        pending = [];
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);
