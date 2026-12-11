import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes } from 'lucide-react';
import Button from '../common/Button';
import { AUTH_ENABLED } from '../../utils/constants';
import { simulateExpiredToken } from '../../services/tokenDemo';

export default function Header() {
  const [status, setStatus] = useState('');

  const testRefresh = async () => {
    setStatus('Testing...');
    try {
      const user = await simulateExpiredToken();
      setStatus(`Token refreshed, request retried (user: ${user.username})`);
    } catch (error) {
      setStatus(`Refresh failed: ${error.message}`);
    }
  };

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Boxes size={22} className="text-blue-600" /> Product Dashboard
        </Link>
        {AUTH_ENABLED && (
          <div className="flex items-center gap-3">
            {status && <span className="hidden text-xs text-gray-500 sm:inline">{status}</span>}
            <Button variant="secondary" onClick={testRefresh} className="!py-1">Test token refresh</Button>
          </div>
        )}
      </div>
    </header>
  );
}
