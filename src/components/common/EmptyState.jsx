import { PackageSearch } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here', message }) {
  return (
    <div className="flex flex-col items-center gap-2 p-10 text-center text-gray-500">
      <PackageSearch size={32} />
      <p className="font-medium text-gray-700">{title}</p>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
