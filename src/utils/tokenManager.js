// Single place that knows where tokens are stored.
const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';

const tokenManager = {
  getAccessToken: () => localStorage.getItem(ACCESS_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  setAccessToken: (token) => localStorage.setItem(ACCESS_KEY, token),
  setTokens: ({ accessToken, refreshToken }) => {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export default tokenManager;
