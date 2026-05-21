'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ScanSearch,
  AlertTriangle,
  Zap,
  Landmark,
  Clock,
  Shield,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/scan', label: 'Scan Contract', icon: ScanSearch },
  { href: '/vulnerabilities', label: 'Vulnerabilities', icon: AlertTriangle },
  { href: '/exploits', label: 'Exploits', icon: Zap },
  { href: '/protocols', label: 'Protocols', icon: Landmark },
  { href: '/history', label: 'Scan History', icon: Clock },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-[#1f1f2e] bg-[#0a0a0f] p-4 flex flex-col h-screen sticky top-0">
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <Shield className="text-indigo-400" size={24} />
          <div>
            <h1 className="text-xl font-bold text-white">DeFi Auditor</h1>
            <p className="text-xs text-gray-500 mt-0.5">AI Security Scanner</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1f1f2e] text-white'
                  : 'hover:bg-[#1f1f2e] text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-[#1f1f2e]">
        <div className="text-xs text-gray-500">
          <p>Status: <span className="text-green-400">Online</span></p>
          <p className="mt-1">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
