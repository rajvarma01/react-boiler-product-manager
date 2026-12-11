import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import tokenManager from '../utils/tokenManager';

// Plain axios client: NOT the shared instance, so the refresh call is never intercepted.
const authClient = axios.create({ baseURL: API_BASE_URL });

export const login = async (username, password) => {
  const { data } = await authClient.post('/auth/login', { username, password, expiresInMins: 30 });
  tokenManager.setTokens(data);
  return data;
};

export const refreshAccessToken = async () => {
  const refreshToken = tokenManager.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token available');
  const { data } = await authClient.post('/auth/refresh', { refreshToken, expiresInMins: 30 });
  tokenManager.setTokens(data);
  return data.accessToken;
};

export const logout = () => tokenManager.clear();
