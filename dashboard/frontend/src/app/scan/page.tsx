'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ScanSearch, Loader2 } from 'lucide-react';
import { Scan } from '@/types';
import { SeverityBadge, ChainBadge, CodeBlock } from '@/components';

const CHAINS = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'bsc', label: 'BSC' },
  { value: 'polygon', label: 'Polygon' },
  { value: 'arbitrum', label: 'Arbitrum' },
  { value: 'optimism', label: 'Optimism' },
  { value: 'avalanche', label: 'Avalanche' },
  { value: 'base', label: 'Base' },
  { value: 'solana', label: 'Solana' },
];

export default function ScanPage() {
  const [address, setAddress] = useState('');
  const [chain, setChain] = useState('ethereum');
  const [deepScan, setDeepScan] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<Scan | null>(null);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!address) {
      setError('Please enter a contract address');
      return;
    }

    setScanning(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/v1/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, chain, deep_scan: deepScan }),
      });
      const data = await res.json();

      const scanId = data.scan_id;
      let attempts = 0;
      while (attempts < 30) {
        await new Promise(r => setTimeout(r, 1000));
        const pollRes = await fetch(`/api/v1/scan/${scanId}`);
        const pollData = await pollRes.json();
        if (pollData.status === 'completed' || pollData.status === 'failed') {
          setResult(pollData);
          break;
        }
        attempts++;
      }
      if (attempts >= 30) {
        setError('Scan timed out. Check scan history for results.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to scan');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Scan Contract</h1>
        <p className="text-gray-500 text-sm mt-1">Enter a smart contract address to analyze for vulnerabilities</p>
      </div>

      <div className="card p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Contract Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="0x..."
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Chain</label>
              <select value={chain} onChange={(e) => setChain(e.target.value)} className="w-full">
                {CHAINS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Scan Options</label>
              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input
                  type="checkbox"
                  checked={deepScan}
                  onChange={(e) => setDeepScan(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm text-gray-300">Deep AI Analysis</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{error}</div>
          )}

          <button
            onClick={handleScan}
            disabled={scanning}
            className="btn-primary w-full disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {scanning ? <><Loader2 size={16} className="animate-spin" /> Scanning...</> : <><ScanSearch size={16} /> Start Scan</>}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Scan Results</h2>
              {result.scan_id && (
                <Link href={`/scan/${result.scan_id}`} className="text-sm text-indigo-400 hover:underline">
                  View Full Details
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-gray-500">Status</div>
                <div className={`text-lg font-bold ${result.status === 'completed' ? 'text-green-400' : 'text-red-400'}`}>
                  {result.status}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Risk Score</div>
                <div className={`text-lg font-bold ${result.risk_score >= 70 ? 'text-red-400' : result.risk_score >= 40 ? 'text-orange-400' : 'text-green-400'}`}>
                  {result.risk_score}/100
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Confidence</div>
                <div className="text-lg font-bold text-blue-400">{result.confidence}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Vulnerabilities</div>
                <div className="text-lg font-bold text-purple-400">{result.vulnerabilities?.length || 0}</div>
              </div>
            </div>
          </div>

          {result.vulnerabilities?.length > 0 && (
            <div className="card">
              <div className="p-4 border-b border-[#1f1f2e]">
                <h2 className="text-lg font-semibold text-white">Vulnerabilities Found</h2>
              </div>
              <div className="p-4 space-y-3">
                {result.vulnerabilities.map((vuln, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border ${
                    vuln.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                    vuln.severity === 'high' ? 'bg-orange-500/5 border-orange-500/20' :
                    'bg-yellow-500/5 border-yellow-500/20'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <SeverityBadge severity={vuln.severity} />
                          <span className="text-white font-medium">{vuln.title}</span>
                        </div>
                        <p className="text-sm text-gray-400 mt-2">{vuln.description}</p>
                        <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Function: </span>
                            <span className="text-gray-300 font-mono">{vuln.affected_function}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Confidence: </span>
                            <span className="text-blue-400">{vuln.confidence}%</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">CVSS</div>
                        <div className={`text-lg font-bold ${
                          (vuln.cvss_score || 0) >= 9 ? 'text-red-400' :
                          (vuln.cvss_score || 0) >= 7 ? 'text-orange-400' : 'text-yellow-400'
                        }`}>
                          {vuln.cvss_score || 'N/A'}
                        </div>
                      </div>
                    </div>
                    {vuln.recommendation && (
                      <div className="mt-3 pt-3 border-t border-white/5">
                        <div className="text-xs text-gray-500 mb-1">Recommendation:</div>
                        <div className="text-sm text-gray-300">{vuln.recommendation}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.exploits && result.exploits.length > 0 && (
            <div className="card">
              <div className="p-4 border-b border-[#1f1f2e]">
                <h2 className="text-lg font-semibold text-white">Generated Exploits</h2>
              </div>
              <div className="p-4 space-y-4">
                {result.exploits.map((exploit, idx) => (
                  <div key={idx} className="border border-[#1f1f2e] rounded-lg overflow-hidden">
                    <div className="p-4 bg-[#0d0d14] border-b border-[#1f1f2e]">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-white font-medium">Exploit #{idx + 1}</span>
                          <span className="ml-2 text-xs text-gray-500">({exploit.type})</span>
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded ${
                          exploit.risk_level === 'dangerous' ? 'bg-red-500/20 text-red-400' :
                          exploit.risk_level === 'caution' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>
                          {exploit.risk_level}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="mb-3">
                        <div className="text-xs text-gray-500 mb-2">Solidity Code:</div>
                        <CodeBlock code={exploit.solidity_code} maxHeight="max-h-48" />
                      </div>
                      <div className="mb-3">
                        <div className="text-xs text-gray-500 mb-2">Steps:</div>
                        <ol className="space-y-1">
                          {exploit.steps.map((step, i) => (
                            <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                              <span className="text-purple-400 font-mono">{i + 1}.</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Gas: </span>
                          <span className="text-gray-300">{exploit.estimated_gas}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Chain: </span>
                          <ChainBadge chain={exploit.chain} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
