'use client';

import { AlertTriangle } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <AlertTriangle className="text-red-400 mb-4" size={48} />
      <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
      <p className="text-gray-400 text-sm mb-6 max-w-md text-center">{error.message || 'An unexpected error occurred.'}</p>
      <button onClick={reset} className="btn-primary">
        Try Again
      </button>
    </div>
  );
}
