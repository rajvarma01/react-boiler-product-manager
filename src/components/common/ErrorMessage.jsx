import { AlertCircle } from 'lucide-react';
import Button from './Button';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      <div className="flex-1">{message}</div>
      {onRetry && <Button variant="secondary" onClick={onRetry} className="!py-1">Retry</Button>}
    </div>
  );
}
