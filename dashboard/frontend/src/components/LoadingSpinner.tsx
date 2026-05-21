'use client';

export default function LoadingSpinner({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-[#1f1f2e] border-t-indigo-500 rounded-full animate-spin mb-4"></div>
      <div className="text-gray-500 text-sm">{text}</div>
    </div>
  );
}
