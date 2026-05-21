'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ScanSearch, AlertTriangle, Landmark, Layers } from 'lucide-react';
import { Stats, Scan, Column } from '@/types';
import { StatCard, SeverityBadge, ChainBadge, StatusIndicator, RiskScoreBar, LoadingSpinner, DataTable } from '@/components';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentScans, setRecentScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [statsRes, scansRes] = await Promise.all([
        fetch('/api/v1/dashboard/stats'),
        fetch('/api/v1/dashboard/recent?limit=5'),
      ]);
      const statsData = await statsRes.json();
      const scansData = await scansRes.json();
      setStats(statsData);
      setRecentScans(scansData.scans || []);
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const pieData = [
    { name: 'Critical', value: stats?.critical_count || 0, color: SEVERITY_COLORS.critical },
    { name: 'High', value: stats?.high_count || 0, color: SEVERITY_COLORS.high },
    { name: 'Medium', value: stats?.medium_count || 0, color: SEVERITY_COLORS.medium },
    { name: 'Low', value: stats?.low_count || 0, color: SEVERITY_COLORS.low },
  ].filter(d => d.value > 0);

  const scanColumns: Column<Scan>[] = [
    {
      key: 'contract_name',
      label: 'Contract',
      render: (_, row) => (
        <div>
          <div className="text-white font-medium">{row.contract_name || 'Unknown'}</div>
          <div className="text-xs text-gray-500 font-mono">{row.address.slice(0, 10)}...</div>
        </div>
      ),
    },
    {
      key: 'chain',
      label: 'Chain',
      render: (val) => <ChainBadge chain={val} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <StatusIndicator status={val} />,
    },
    {
      key: 'risk_score',
      label: 'Risk Score',
      render: (val) => <RiskScoreBar score={val} />,
    },
    {
      key: 'vulnerabilities',
      label: 'Vulnerabilities',
      render: (val) => <span className="text-sm text-red-400 font-medium">{val?.length || 0}</span>,
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (val) => <span className="text-sm text-gray-500">{new Date(val).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of security scans and findings</p>
        </div>
        <Link href="/scan" className="btn-primary">
          + New Scan
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Scans" value={stats?.total_scans || 0} subtitle="Across all chains" icon={<ScanSearch size={20} />} />
        <StatCard title="Vulnerabilities" value={stats?.vulnerabilities_found || 0} subtitle="Including critical ones" color="text-red-400" icon={<AlertTriangle size={20} />} />
        <StatCard title="Protocols" value={stats?.protocols_scanned || 0} subtitle="Lending & DEX" color="text-blue-400" icon={<Landmark size={20} />} />
        <StatCard title="Chains" value={stats?.chains_active || 0} subtitle="Multi-chain support" color="text-purple-400" icon={<Layers size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Severity Breakdown</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              {([
                { sev: 'critical', color: 'red', count: stats?.critical_count || 0 },
                { sev: 'high', color: 'orange', count: stats?.high_count || 0 },
                { sev: 'medium', color: 'yellow', count: stats?.medium_count || 0 },
                { sev: 'low', color: 'green', count: stats?.low_count || 0 },
              ]).map(({ sev, color, count }) => (
                <div key={sev} className={`flex items-center gap-3 p-3 rounded-lg bg-${color}-500/10 border border-${color}-500/20`}>
                  <div className={`w-3 h-3 rounded-full bg-${color}-500`} />
                  <div>
                    <div className="text-sm text-gray-400 capitalize">{sev}</div>
                    <div className={`text-xl font-bold text-${color}-400`}>
                      {count}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #1f1f2e', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-gray-500 text-sm">No data yet</div>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/scan" className="flex items-center gap-3 p-3 rounded-lg bg-[#1f1f2e] hover:bg-[#2a2a3e] transition-colors">
              <ScanSearch className="text-indigo-400" size={20} />
              <div>
                <div className="text-white text-sm font-medium">Scan Contract</div>
                <div className="text-xs text-gray-500">Analyze a smart contract for vulnerabilities</div>
              </div>
            </Link>
            <Link href="/protocols" className="flex items-center gap-3 p-3 rounded-lg bg-[#1f1f2e] hover:bg-[#2a2a3e] transition-colors">
              <Landmark className="text-blue-400" size={20} />
              <div>
                <div className="text-white text-sm font-medium">Browse Protocols</div>
                <div className="text-xs text-gray-500">View supported DeFi protocols</div>
              </div>
            </Link>
            <Link href="/vulnerabilities" className="flex items-center gap-3 p-3 rounded-lg bg-[#1f1f2e] hover:bg-[#2a2a3e] transition-colors">
              <AlertTriangle className="text-orange-400" size={20} />
              <div>
                <div className="text-white text-sm font-medium">Vulnerability DB</div>
                <div className="text-xs text-gray-500">Known vulnerability patterns</div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-[#1f1f2e]">
          <h2 className="text-lg font-semibold text-white">Recent Scans</h2>
        </div>
        <DataTable
          columns={scanColumns}
          data={recentScans}
          onRowClick={(row) => window.location.href = `/scan/${row.scan_id}`}
          emptyMessage="No scans yet. Click 'New Scan' to start."
        />
      </div>
    </div>
  );
}
