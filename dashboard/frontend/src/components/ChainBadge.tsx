'use client';

export const CHAIN_COLORS: Record<string, string> = {
  ethereum: '#627EEA',
  bsc: '#F0B90B',
  polygon: '#8247E5',
  arbitrum: '#28A0F0',
  optimism: '#FF0420',
  avalanche: '#E84142',
  base: '#0052FF',
  solana: '#9945FF',
};

export default function ChainBadge({ chain }: { chain: string }) {
  return (
    <span
      className="chain-badge"
      style={{ borderColor: CHAIN_COLORS[chain] || '#333' }}
    >
      {chain}
    </span>
  );
}
