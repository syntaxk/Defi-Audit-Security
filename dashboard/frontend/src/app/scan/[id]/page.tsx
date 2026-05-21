'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Zap, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Scan, Exploit } from '@/types';
import { LoadingSpinner, StatCard, SeverityBadge, ChainBadge, CodeBlock, StatusIndicator, RiskScoreBar, Modal } from '@/components';

export default function ScanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scanId = params.id as string;
  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [testResult, setTestResult] = useState<{ success: boolean; details?: string[] } | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const fetchScan = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/scan/${scanId}`);
      const data = await res.json();
      setScan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [scanId]);

  useEffect(() => {
    fetchScan();
  }, [fetchScan]);

  useEffect(() => {
    if (scan?.status === 'scanning') {
      const interval = setInterval(fetchScan, 2000);
      return () => clearInterval(interval);
    }
  }, [scan?.status, fetchScan]);

  const testExploit = async (exploitId: string) => {
    setTestingId(exploitId);
    try {
      const res = await fetch(`/api/v1/test-exploit/${exploitId}`, { method: 'POST' });
      const data = await res.json();
      setTestResult(data);
    } catch (err) {
      setTestResult({ success: false, details: ['Test request failed'] });
    } finally {
      setTestingId(null);
    }
  };

  if (loading) return <LoadingSpinner text="Loading scan details..." />;
  if (!scan) return <div className="text-center py-12 text-red-400">Scan not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/history" className="p-2 rounded-lg hover:bg-[#1f1f2e] text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Scan Details</h1>
          <p className="text-gray-500 text-sm mt-1 font-mono">{scan.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Status" value={scan.status} subtitle={scan.contract_name || 'Unknown contract'} />
        <StatCard title="Risk Score" value={`${scan.risk_score}/100`} subtitle="Overall risk" color={scan.risk_score >= 70 ? 'text-red-400' : scan.risk_score >= 40 ? 'text-orange-400' : 'text-green-400'} />
        <StatCard title="Confidence" value={`${scan.confidence}%`} subtitle="Analysis confidence" color="text-blue-400" />
        <StatCard title="Vulnerabilities" value={scan.vulnerabilities?.length || 0} subtitle="Issues found" color="text-purple-400" />
      </div>

      <div className="flex items-center gap-3">
        <ChainBadge chain={scan.chain} />
        <StatusIndicator status={scan.status} />
        <RiskScoreBar score={scan.risk_score} />
      </div>

      {scan.vulnerabilities && scan.vulnerabilities.length > 0 && (
        <div className="card">
          <div className="p-4 border-b border-[#1f1f2e] flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange-400" />
            <h2 className="text-lg font-semibold text-white">Vulnerabilities ({scan.vulnerabilities.length})</h2>
          </div>
          <div className="p-4 space-y-3">
            {scan.vulnerabilities.map((vuln, idx) => (
              <div key={idx} className={`p-4 rounded-lg border ${
                vuln.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                vuln.severity === 'high' ? 'bg-orange-500/5 border-orange-500/20' :
                'bg-yellow-500/5 border-yellow-500/20'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={vuln.severity} />
                      <span className="text-white font-medium">{vuln.title}</span>
                    </div>
                    <p className="text-sm text-gray-400 mt-2">{vuln.description}</p>
                    <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                      {vuln.affected_function && (
                        <div>
                          <span className="text-gray-500">Function: </span>
                          <span className="text-gray-300 font-mono">{vuln.affected_function}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-500">Confidence: </span>
                        <span className="text-blue-400">{vuln.confidence}%</span>
                      </div>
                    </div>
                    {vuln.recommendation && (
                      <div className="mt-3 pt-3 border-t border-white/5">
                        <div className="text-xs text-gray-500 mb-1">Recommendation:</div>
                        <div className="text-sm text-gray-300">{vuln.recommendation}</div>
                      </div>
                    )}
                  </div>
                  {vuln.cvss_score && (
                    <div className="text-right ml-4">
                      <div className="text-xs text-gray-500">CVSS</div>
                      <div className={`text-lg font-bold ${vuln.cvss_score >= 9 ? 'text-red-400' : vuln.cvss_score >= 7 ? 'text-orange-400' : 'text-yellow-400'}`}>
                        {vuln.cvss_score}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {scan.exploits && scan.exploits.length > 0 && (
        <div className="card">
          <div className="p-4 border-b border-[#1f1f2e] flex items-center gap-2">
            <Zap size={18} className="text-yellow-400" />
            <h2 className="text-lg font-semibold text-white">Generated Exploits ({scan.exploits.length})</h2>
          </div>
          <div className="p-4 space-y-4">
            {scan.exploits.map((exploit, idx) => (
              <div key={idx} className="border border-[#1f1f2e] rounded-lg overflow-hidden">
                <div className="p-4 bg-[#0d0d14] border-b border-[#1f1f2e] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-white font-medium">{exploit.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      exploit.risk_level === 'dangerous' ? 'bg-red-500/20 text-red-400' :
                      exploit.risk_level === 'caution' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {exploit.risk_level}
                    </span>
                  </div>
                  <button
                    onClick={() => testExploit(exploit.id)}
                    disabled={testingId === exploit.id}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    {testingId === exploit.id ? 'Testing...' : 'Test on Fork'}
                  </button>
                </div>
                <div className="p-4">
                  <CodeBlock code={exploit.solidity_code} maxHeight="max-h-48" />
                  <div className="mt-3">
                    <div className="text-xs text-gray-500 mb-2">Steps:</div>
                    <ol className="space-y-1">
                      {exploit.steps.map((step, i) => (
                        <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                          <span className="text-purple-400 font-mono">{i + 1}.</span> {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="mt-3 text-sm">
                    <span className="text-gray-500">Gas: </span>
                    <span className="text-gray-300">{exploit.estimated_gas.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={!!testResult} onClose={() => setTestResult(null)} title="Test Result">
        {testResult && (
          <div className="space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-lg ${testResult.success ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
              <span className="text-2xl">{testResult.success ? '✅' : '❌'}</span>
              <div>
                <div className={`font-semibold ${testResult.success ? 'text-green-400' : 'text-red-400'}`}>
                  {testResult.success ? 'Exploit Confirmed' : 'Test Failed'}
                </div>
              </div>
            </div>
            {testResult.details && testResult.details.length > 0 && (
              <ul className="space-y-1">
                {testResult.details.map((d, i) => <li key={i} className="text-sm text-gray-300">- {d}</li>)}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
