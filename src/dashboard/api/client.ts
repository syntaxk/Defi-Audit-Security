const DEFAULT_BASE_URL = '/api/v1';

interface RequestConfig {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function request<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = config;
  const url = `${DEFAULT_BASE_URL}${endpoint}`;

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new APIError(res.status, errBody.detail || 'Request failed');
  }

  return res.json();
}

// Scans
export const createScan = (address: string, chain: string, deepScan = true) =>
  request('/scan', { method: 'POST', body: { address, chain, deep_scan: deepScan } });

export const getScan = (scanId: string) =>
  request(`/scan/${scanId}`);

export const listScans = (params?: { status?: string; chain?: string }) => {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.chain) query.set('chain', params.chain);
  const qs = query.toString();
  return request(`/scans${qs ? `?${qs}` : ''}`);
};

export const deleteScan = (scanId: string) =>
  request(`/scan/${scanId}`, { method: 'DELETE' });

// Exploits
export const listExploits = () => request('/exploits');

export const getExploit = (exploitId: string) =>
  request(`/exploit/${exploitId}`);

export const testExploit = (exploitId: string) =>
  request(`/test-exploit/${exploitId}`, { method: 'POST' });

export const getTestResult = (exploitId: string) =>
  request(`/test-result/${exploitId}`);

// Protocols
export const listProtocols = (params?: { type?: string; chain?: string }) => {
  const query = new URLSearchParams();
  if (params?.type) query.set('type', params.type);
  if (params?.chain) query.set('chain', params.chain);
  const qs = query.toString();
  return request(`/protocols${qs ? `?${qs}` : ''}`);
};

export const getProtocol = (name: string) =>
  request(`/protocol/${name}`);

export const scanProtocol = (protocolName: string, chain?: string) =>
  request('/scan-protocol', { method: 'POST', body: { protocol: protocolName, chain } });

// Dashboard
export const getDashboardStats = () => request('/dashboard/stats');

export const getRecentScans = (limit = 5) =>
  request(`/dashboard/recent?limit=${limit}`);

export const getVulnerabilitySummary = () =>
  request('/dashboard/vulnerabilities');

// Chains
export const listChains = () => request('/chains');

// Health
export const healthCheck = () => request('/health');
