'use client';

import { useState, useEffect } from 'react';
import { Landmark, ExternalLink, FileCode } from 'lucide-react';
import { Protocol } from '@/types';
import { ChainBadge, LoadingSpinner } from '@/components';

export default function ProtocolsPage() {
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProtocols();
  }, []);

  const fetchProtocols = async () => {
    try {
      const res = await fetch('/api/v1/protocols');
      const data = await res.json();
      setProtocols(data.protocols || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? protocols : protocols.filter(p => p.type === filter);

  if (loading) return <LoadingSpinner text="Loading protocols..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Landmark className="text-blue-400" size={24} />
            DeFi Protocols
          </h1>
          <p className="text-gray-500 text-sm mt-1">Supported protocols for security scanning</p>
        </div>
        <div className="flex gap-2">
          {['all', 'lending', 'dex'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((protocol) => (
          <div key={protocol.name} className="card p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-white font-semibold text-lg">{protocol.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    protocol.type === 'lending' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    {protocol.type}
                  </span>
                  <span className="text-xs text-gray-500">{protocol.category}</span>
                </div>
              </div>
              {protocol.tvl && (
                <div className="text-right">
                  <div className="text-xs text-gray-500">TVL</div>
                  <div className="text-lg font-bold text-green-400">${(protocol.tvl / 1e9).toFixed(1)}B</div>
                </div>
              )}
            </div>

            <div className="mb-4">
              <div className="text-xs text-gray-500 mb-2">Chains:</div>
              <div className="flex flex-wrap gap-2">
                {protocol.chains.map((chain) => (
                  <ChainBadge key={chain} chain={chain} />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                <FileCode size={12} /> Contracts:
              </div>
              <div className="space-y-1">
                {Object.entries(protocol.contracts).map(([name, address]) => (
                  <div key={name} className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">{name}:</span>
                    <span className="font-mono text-gray-500 text-xs">
                      {(address as string).slice(0, 12)}...{(address as string).slice(-6)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {protocol.website && (
              <div className="mt-4 pt-4 border-t border-[#1f1f2e]">
                <a
                  href={protocol.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:underline flex items-center gap-1"
                >
                  <ExternalLink size={12} /> {protocol.website}
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
