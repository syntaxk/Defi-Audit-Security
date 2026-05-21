'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Shield } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SeverityBadge, LoadingSpinner } from '@/components';

const vulnDetails: Record<string, { name: string; severity: string; description: string; defiImpact: string }> = {
  reentrancy: { name: 'Reentrancy Attack', severity: 'critical', description: 'Function makes external call before state update, allowing recursive calls', defiImpact: 'Can drain entire liquidity pool or lending reserve' },
  oracle_manipulation: { name: 'Oracle Manipulation', severity: 'critical', description: 'Price oracle can be manipulated via flash loans or large trades', defiImpact: 'Wrong liquidation prices, unfair token swaps' },
  flash_loan_attack: { name: 'Flash Loan Attack Vector', severity: 'critical', description: 'Protocol vulnerable to flash loan exploitation', defiImpact: 'Can manipulate prices within single transaction' },
  price_manipulation: { name: 'Price Manipulation', severity: 'critical', description: 'Token price can be artificially inflated or deflated', defiImpact: 'Unfair trading, wrong collateral values' },
  access_control: { name: 'Access Control Vulnerability', severity: 'high', description: 'Critical function lacks proper access modifier', defiImpact: 'Unauthorized users can pause/unpause or drain funds' },
  front_running: { name: 'Front-Running Vulnerability', severity: 'medium', description: 'Transaction can be front-run by MEV bots', defiImpact: 'Users receive worse prices' },
  sandwich_attack: { name: 'Sandwich Attack', severity: 'medium', description: 'Transaction can be sandwiched for profit extraction', defiImpact: 'MEV extraction from user trades' },
  governance_attack: { name: 'Governance Attack', severity: 'high', description: 'Governance proposals can be manipulated', defiImpact: 'Malicious proposals can drain treasury' },
  yield_vulnerability: { name: 'Yield Vulnerability', severity: 'high', description: 'Yield calculations can be manipulated', defiImpact: 'Inflated rewards, protocol insolvency' },
  liquidity_drain: { name: 'Liquidity Drain', severity: 'critical', description: 'Protocol liquidity can be drained through exploit', defiImpact: 'Complete loss of user funds' },
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
};

export default function VulnerabilitiesPage() {
  const [vulns, setVulns] = useState<{ type: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVulnerabilities();
  }, []);

  const fetchVulnerabilities = async () => {
    try {
      const res = await fetch('/api/v1/dashboard/vulnerabilities');
      const data = await res.json();
      setVulns(data.by_type ? Object.entries(data.by_type).map(([type, count]) => ({ type, count: count as number })) : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading vulnerabilities..." />;

  const chartData = Object.entries(vulnDetails).map(([key, vuln]) => {
    const found = vulns.find(v => v.type === key);
    return { name: vuln.name.split(' ')[0], count: found?.count || 0, severity: vuln.severity };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <AlertTriangle className="text-orange-400" size={24} />
          Vulnerability Database
        </h1>
        <p className="text-gray-500 text-sm mt-1">Known vulnerability patterns for DeFi protocols</p>
      </div>

      {chartData.some(d => d.count > 0) && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Vulnerability Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #1f1f2e', borderRadius: '8px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={SEVERITY_COLORS[entry.severity] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {Object.entries(vulnDetails).map(([key, vuln]) => {
          const found = vulns.find(v => v.type === key);
          return (
            <div key={key} className={`card p-5 border-l-4 ${
              vuln.severity === 'critical' ? 'border-l-red-500' :
              vuln.severity === 'high' ? 'border-l-orange-500' :
              'border-l-yellow-500'
            }`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-white font-semibold">{vuln.name}</h3>
                    <SeverityBadge severity={vuln.severity} />
                  </div>
                  <p className="text-sm text-gray-400 mt-2">{vuln.description}</p>
                  <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                    <Shield size={12} /> DeFi Impact: <span className="text-gray-300">{vuln.defiImpact}</span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">Times Found</div>
                  <div className="text-2xl font-bold text-white">{found?.count || 0}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
