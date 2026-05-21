import { z } from "zod";

export const ChainConfigSchema = z.object({
  id: z.number(),
  name: z.string(),
  shortName: z.string(),
  rpcUrl: z.string(),
  explorerApi: z.string(),
  explorerApiKey: z.string().optional(),
  nativeCurrency: z.object({
    name: z.string(),
    symbol: z.string(),
    decimals: z.number(),
  }),
  blockTime: z.number(), // in seconds
  forkBlock: z.number().optional(),
});

export type ChainConfig = z.infer<typeof ChainConfigSchema>;

export const CHAINS: Record<string, ChainConfig> = {
  ethereum: {
    id: 1,
    name: "Ethereum Mainnet",
    shortName: "ETH",
    rpcUrl: process.env.ETHEREUM_RPC_URL || "https://eth.llamarpc.com",
    explorerApi: "https://api.etherscan.io/api",
    explorerApiKey: process.env.ETHERSCAN_API_KEY,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    blockTime: 12,
  },
  bsc: {
    id: 56,
    name: "BNB Smart Chain",
    shortName: "BSC",
    rpcUrl: process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org/",
    explorerApi: "https://api.bscscan.com/api",
    explorerApiKey: process.env.BSCSCAN_API_KEY,
    nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
    blockTime: 3,
  },
  polygon: {
    id: 137,
    name: "Polygon",
    shortName: "MATIC",
    rpcUrl: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com/",
    explorerApi: "https://api.polygonscan.com/api",
    explorerApiKey: process.env.POLYGONSCAN_API_KEY,
    nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
    blockTime: 2,
  },
  arbitrum: {
    id: 42161,
    name: "Arbitrum One",
    shortName: "ARB",
    rpcUrl: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    explorerApi: "https://api.arbiscan.io/api",
    explorerApiKey: process.env.ETHERSCAN_API_KEY,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    blockTime: 0.25,
  },
  optimism: {
    id: 10,
    name: "Optimism",
    shortName: "OP",
    rpcUrl: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    explorerApi: "https://api-optimistic.etherscan.io/api",
    explorerApiKey: process.env.ETHERSCAN_API_KEY,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    blockTime: 2,
  },
  avalanche: {
    id: 43114,
    name: "Avalanche C-Chain",
    shortName: "AVAX",
    rpcUrl: process.env.AVALANCHE_RPC_URL || "https://api.avax.network/ext/bc/C/rpc",
    explorerApi: "https://api.snowtrace.io/api",
    explorerApiKey: process.env.ETHERSCAN_API_KEY,
    nativeCurrency: { name: "AVAX", symbol: "AVAX", decimals: 18 },
    blockTime: 2,
  },
  base: {
    id: 8453,
    name: "Base",
    shortName: "BASE",
    rpcUrl: process.env.BASE_RPC_URL || "https://mainnet.base.org",
    explorerApi: "https://api.basescan.org/api",
    explorerApiKey: process.env.BASESCAN_API_KEY,
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    blockTime: 2,
  },
  solana: {
    id: 0, // Not EVM
    name: "Solana",
    shortName: "SOL",
    rpcUrl: process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
    explorerApi: "https://public-api.solscan.io",
    nativeCurrency: { name: "SOL", symbol: "SOL", decimals: 9 },
    blockTime: 0.4,
  },
};

export function getChainByName(name: string): ChainConfig {
  const chain = CHAINS[name.toLowerCase()];
  if (!chain) {
    throw new Error(`Chain ${name} not supported. Available: ${Object.keys(CHAINS).join(", ")}`);
  }
  return chain;
}

export function getAllChains(): ChainConfig[] {
  return Object.values(CHAINS);
}
