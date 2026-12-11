import { useEffect } from 'react';
import AppRoutes from './routes/AppRoutes';
import { login } from './services/authService';
import tokenManager from './utils/tokenManager';
import { AUTH_ENABLED, DEMO_USERNAME, DEMO_PASSWORD } from './utils/constants';

export default function App() {
  // Demo login once, so the axios interceptor has a token to attach.
  useEffect(() => {
    if (AUTH_ENABLED && !tokenManager.getAccessToken()) {
      login(DEMO_USERNAME, DEMO_PASSWORD).catch((e) => console.warn('Demo login failed:', e.message));
    }
  }, []);

  return <AppRoutes />;
}
