'use client';

import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  color?: string;
  icon?: ReactNode;
}

export default function StatCard({ title, value, subtitle, color = 'text-white', icon }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className="text-gray-500 text-sm">{title}</div>
        {icon && <div className="text-gray-600">{icon}</div>}
      </div>
      <div className={`text-3xl font-bold mt-2 ${color}`}>{value}</div>
      <div className="text-xs text-gray-600 mt-1">{subtitle}</div>
    </div>
  );
}
