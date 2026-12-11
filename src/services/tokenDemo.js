import axiosInstance from './axiosInstance';
import tokenManager from '../utils/tokenManager';

// DummyJSON product endpoints ignore auth, but /auth/me enforces it.
// 1) store a bad access token  2) call /auth/me -> 401  3) interceptor refreshes + retries.
export const simulateExpiredToken = async () => {
  tokenManager.setAccessToken('expired.invalid.token');
  const { data } = await axiosInstance.get('/auth/me');
  return data;
};
