'use client';

import { useState, useEffect, useCallback } from 'react';
import * as api from './client';

interface UseQueryResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function useQuery<T>(fetcher: () => Promise<T>): UseQueryResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useDashboardStats() {
  return useQuery(() => api.getDashboardStats());
}

export function useRecentScans(limit = 5) {
  return useQuery(() => api.getRecentScans(limit));
}

export function useScan(scanId: string) {
  return useQuery(() => api.getScan(scanId));
}

export function useExploits() {
  return useQuery(() => api.listExploits());
}

export function useProtocols(params?: { type?: string; chain?: string }) {
  return useQuery(() => api.listProtocols(params));
}

export function useVulnerabilitySummary() {
  return useQuery(() => api.getVulnerabilitySummary());
}

export function useChains() {
  return useQuery(() => api.listChains());
}
