'use client';

import { SeverityLevel } from '@/types';

const severityConfig: Record<SeverityLevel, { bg: string; text: string; label: string }> = {
  critical: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'CRITICAL' },
  high: { bg: 'bg-orange-500/20', text: 'text-orange-400', label: 'HIGH' },
  medium: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'MEDIUM' },
  low: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'LOW' },
  informational: { bg: 'bg-gray-500/20', text: 'text-gray-400', label: 'INFO' },
};

export default function SeverityBadge({ severity, size = 'sm' }: { severity: string; size?: 'sm' | 'md' }) {
  const config = severityConfig[severity as SeverityLevel] || severityConfig.informational;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`font-medium rounded ${sizeClasses} ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}
