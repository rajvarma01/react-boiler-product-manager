import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import tokenManager from '../utils/tokenManager';
import { refreshAccessToken } from './authService';

const axiosInstance = axios.create({ baseURL: API_BASE_URL, timeout: 10000 });

// Shared promise: if 5 requests fail with 401 at once, only ONE refresh call runs.
let refreshPromise = null;

const isTokenExpired = (error) => {
  const status = error.response?.status;
  const message = error.response?.data?.message || '';
  return status === 401 || (status === 403 && /token/i.test(message));
};

// 1) Attach the access token to every request.
axiosInstance.interceptors.request.use((config) => {
  const token = tokenManager.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2) On token expiry: refresh once, retry the original request once.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Network errors / cancelled requests have no response: not an auth problem.
    if (!error.response || !original) return Promise.reject(error);

    if (!isTokenExpired(error) || original._retry) return Promise.reject(error);

    original._retry = true; // prevents infinite loops
    try {
      refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null; });
      const newToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(original);
    } catch (refreshError) {
      tokenManager.clear(); // refresh failed -> user must log in again
      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;
