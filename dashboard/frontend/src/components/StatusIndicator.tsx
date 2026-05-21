'use client';

const statusConfig: Record<string, { color: string; dotColor: string; pulse?: boolean }> = {
  completed: { color: 'text-green-400', dotColor: 'bg-green-400' },
  scanning: { color: 'text-yellow-400', dotColor: 'bg-yellow-400', pulse: true },
  failed: { color: 'text-red-400', dotColor: 'bg-red-400' },
  pending: { color: 'text-gray-400', dotColor: 'bg-gray-400' },
};

export default function StatusIndicator({ status }: { status: string }) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor} ${config.pulse ? 'animate-pulse' : ''}`} />
      {status}
    </span>
  );
}
