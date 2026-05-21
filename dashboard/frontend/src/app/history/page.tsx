'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Filter } from 'lucide-react';
import { Scan, Column } from '@/types';
import { LoadingSpinner, DataTable, StatusIndicator, ChainBadge, RiskScoreBar, SeverityBadge } from '@/components';

const CHAINS = ['all', 'ethereum', 'bsc', 'polygon', 'arbitrum', 'optimism', 'avalanche', 'base', 'solana'];
const STATUSES = ['all', 'completed', 'scanning', 'failed', 'pending'];

export default function HistoryPage() {
  const router = useRouter();
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [chainFilter, setChainFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    try {
      const res = await fetch('/api/v1/scans');
      const data = await res.json();
      setScans(data.scans || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = scans.filter(s => {
    if (chainFilter !== 'all' && s.chain !== chainFilter) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    return true;
  });

  const columns: Column<Scan>[] = [
    {
      key: 'address',
      label: 'Contract',
      render: (_, row) => (
        <div>
          <div className="text-white font-medium">{row.contract_name || 'Unknown'}</div>
          <div className="text-xs text-gray-500 font-mono">{row.address.slice(0, 14)}...</div>
        </div>
      ),
    },
    { key: 'chain', label: 'Chain', render: (val) => <ChainBadge chain={val} /> },
    { key: 'status', label: 'Status', render: (val) => <StatusIndicator status={val} /> },
    { key: 'risk_score', label: 'Risk Score', render: (val) => <RiskScoreBar score={val} /> },
    {
      key: 'vulnerabilities',
      label: 'Vulnerabilities',
      render: (val) => {
        const count = val?.length || 0;
        return <span className={`text-sm font-medium ${count > 0 ? 'text-red-400' : 'text-green-400'}`}>{count}</span>;
      },
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (val) => <span className="text-sm text-gray-500">{new Date(val).toLocaleDateString()}</span>,
    },
  ];

  if (loading) return <LoadingSpinner text="Loading scan history..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Clock className="text-indigo-400" size={24} />
          Scan History
        </h1>
        <p className="text-gray-500 text-sm mt-1">Browse all previous security scans</p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Filter size={14} /> Filters:
          </div>
          <select
            value={chainFilter}
            onChange={(e) => setChainFilter(e.target.value)}
            className="text-sm py-1.5 px-3"
          >
            {CHAINS.map(c => <option key={c} value={c}>{c === 'all' ? 'All Chains' : c}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm py-1.5 px-3"
          >
            {STATUSES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>)}
          </select>
          <span className="text-sm text-gray-500">{filtered.length} results</span>
        </div>
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => router.push(`/scan/${row.scan_id}`)}
          emptyMessage="No scans found matching your filters."
        />
      </div>
    </div>
  );
}
