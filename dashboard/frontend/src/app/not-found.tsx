import Link from 'next/link';
import { ShieldQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <ShieldQuestion className="text-gray-600 mb-4" size={64} />
      <h2 className="text-2xl font-bold text-white mb-2">Page Not Found</h2>
      <p className="text-gray-400 text-sm mb-6">The page you are looking for does not exist.</p>
      <Link href="/" className="btn-primary">
        Back to Dashboard
      </Link>
    </div>
  );
}
