export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'informational';

export type ScanStatus = 'pending' | 'scanning' | 'completed' | 'failed';

export type ChainName = 'ethereum' | 'bsc' | 'polygon' | 'arbitrum' | 'optimism' | 'avalanche' | 'base' | 'solana';

export interface Stats {
  total_scans: number;
  vulnerabilities_found: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  protocols_scanned: number;
  chains_active: number;
}

export interface Vulnerability {
  id?: string;
  type: string;
  severity: SeverityLevel;
  title: string;
  description: string;
  affected_function?: string;
  affected_contract?: string;
  confidence: number;
  impact?: string;
  recommendation?: string;
  cwe_id?: string;
  cvss_score?: number;
}

export interface Exploit {
  id: string;
  type: string;
  solidity_code: string;
  test_script?: string;
  steps: string[];
  estimated_gas: number;
  risk_level: 'dangerous' | 'caution' | 'safe';
  contract_address: string;
  chain: string;
  vulnerability_id?: string;
}

export interface Scan {
  scan_id: string;
  status: ScanStatus;
  address: string;
  chain: ChainName;
  contract_name: string | null;
  risk_score: number;
  confidence: number;
  vulnerabilities: Vulnerability[];
  exploits?: Exploit[];
  created_at: string;
  completed_at: string | null;
}

export interface Protocol {
  name: string;
  type: 'lending' | 'dex';
  category: string;
  chains: ChainName[];
  contracts: Record<string, string>;
  tvl?: number;
  website?: string;
}

export interface DashboardStats {
  total_scans: number;
  vulnerabilities_found: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  protocols_scanned: number;
  chains_active: number;
}

export interface VulnerabilitySummary {
  by_type: Record<string, number>;
  by_severity: Record<SeverityLevel, number>;
  total: number;
}

export interface TestResult {
  success: boolean;
  exploit_id: string;
  tx_hash?: string;
  gas_used?: number;
  details?: string[];
  error?: string;
}

export interface Column<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}
