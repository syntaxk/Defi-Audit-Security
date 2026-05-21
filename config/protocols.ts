import { z } from "zod";

export const ProtocolTypeSchema = z.enum(["lending", "dex"]);
export type ProtocolType = z.infer<typeof ProtocolTypeSchema>;

export const ProtocolSchema = z.object({
  name: z.string(),
  type: ProtocolTypeSchema,
  chains: z.array(z.string()),
  contracts: z.record(z.string(), z.string()), // contract_name -> address per chain
  category: z.string(),
  tvl: z.number().optional(),
  website: z.string().optional(),
  auditStatus: z.string().optional(),
});

export type Protocol = z.infer<typeof ProtocolSchema>;

// Known DeFi Protocols - Lending
export const LENDING_PROTOCOLS: Protocol[] = [
  {
    name: "Aave V3",
    type: "lending",
    chains: ["ethereum", "polygon", "arbitrum", "optimism", "avalanche"],
    contracts: {
      Pool: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
      PoolDataProvider: "0x7B4EB56E7CD4b454BA8ff71E4518426c3398DDa",
      PriceOracle: "0x54586bE62E3c3580375aE3723C145253060Ca0C2",
    },
    category: "Blue Chip",
    tvl: 10_000_000_000,
    website: "https://aave.com",
  },
  {
    name: "Compound V3",
    type: "lending",
    chains: ["ethereum", "polygon", "arbitrum", "base"],
    contracts: {
      Comptroller: "0xc3d688B66703497DAA19211EEdff47f25384cdc3",
      ExchangeProxy: "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F",
    },
    category: "Blue Chip",
    tvl: 2_000_000_000,
    website: "https://compound.finance",
  },
  {
    name: "MakerDAO",
    type: "lending",
    chains: ["ethereum"],
    contracts: {
      MakerDAOCore: "0x9759A6Ac9097729132A26140108d7179Aeb01241",
      DssVault: "0xBA12222222228d8Ba445958a75a0704d566BF2C8",
    },
    category: "Blue Chip",
    tvl: 8_000_000_000,
    website: "https://makerdao.com",
  },
  {
    name: "Venus Protocol",
    type: "lending",
    chains: ["bsc"],
    contracts: {
      Comptroller: "0xfD36E2c43651Df05e5881dA33bA852d4bC56c891",
      Lens: "0xd55A98F35e795CEA9D3caB0496C26AFda840aD76",
    },
    category: "BSC Blue Chip",
    tvl: 500_000_000,
    website: "https://venus.io",
  },
  {
    name: "Benqi",
    type: "lending",
    chains: ["avalanche"],
    contracts: {
      Comptroller: "0x486Af39472f6cB7f3C7883Be8445c6ea8565F28E",
      QiToken: "0x5C0401e81Bc477F1d98bd7F411F6A9aB0426Cc88",
    },
    category: "Avalanche Blue Chip",
    tvl: 300_000_000,
    website: "https://benqi.fi",
  },
];

// Known DeFi Protocols - DEX
export const DEX_PROTOCOLS: Protocol[] = [
  {
    name: "Uniswap V3",
    type: "dex",
    chains: ["ethereum", "polygon", "arbitrum", "optimism"],
    contracts: {
      Factory: "0x1F98431c8aD98523631AE4a59f267346ea31F984",
      Router: "0xE592427A0AEce92De3Edee1F18E0157C05861564",
      Quoter: "0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6",
    },
    category: "Blue Chip",
    tvl: 5_000_000_000,
    website: "https://uniswap.org",
  },
  {
    name: "Uniswap V4",
    type: "dex",
    chains: ["ethereum"],
    contracts: {
      PoolManager: "0x0000000000000000000000000000000000000000", // Placeholder - check official docs
      UniversalRouter: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
    },
    category: "Blue Chip",
    tvl: 2_000_000_000,
    website: "https://uniswap.org",
    auditStatus: "Hooks-enabled - higher attack surface",
  },
  {
    name: "SushiSwap V3",
    type: "dex",
    chains: ["ethereum", "polygon", "arbitrum", "optimism"],
    contracts: {
      Factory: "0xbAFd29524D88D46F1949faCEc02548B0a827f4c4",
      Router: "0x2c0f10b2885bb9f21bc6a02d865f518f21bcb044",
    },
    category: "Blue Chip",
    tvl: 500_000_000,
    website: "https://sushi.com",
  },
  {
    name: "PancakeSwap V3",
    type: "dex",
    chains: ["bsc", "ethereum", "arbitrum"],
    contracts: {
      Factory: "0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865",
      Router: "0x13f4C31324373999B9C683204999465f32E0a91c",
    },
    category: "BSC Blue Chip",
    tvl: 2_000_000_000,
    website: "https://pancakeswap.finance",
  },
  {
    name: "Curve Finance",
    type: "dex",
    chains: ["ethereum"],
    contracts: {
      Factory: "0xB9fC157394Ff8141782c0ebF386e08d2D7FDA095",
      Registry: "0x90E00AeE21B55C4FeD96A5Af93424609A05C5613",
    },
    category: "Blue Chip",
    tvl: 3_000_000_000,
    website: "https://curve.fi",
  },
  {
    name: "Trader Joe",
    type: "dex",
    chains: ["avalanche"],
    contracts: {
      Factory: "0x9Ad6C38FB942854c751550eCa6A29BFDb0a37e56",
      Router: "0x60aE61682c53062abbf197f123eb726d46278d41",
    },
    category: "Avalanche Blue Chip",
    tvl: 200_000_000,
    website: "https://traderjoexyz.com",
  },
  {
    name: "Meteora",
    type: "dex",
    chains: ["solana", "ethereum", "bsc"],
    contracts: {
      DLMM_Pool: "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo", // Solana - Dynamic Liquidity Market Maker
      Factory_EVM: "0x1f984a113B6c3aA6D502E048d42f789042D090e5", // EVM placeholder
    },
    category: "Dynamic Pools",
    tvl: 800_000_000,
    website: "https://meteora.ag",
    auditStatus: "Dynamic fee pools - unique attack vectors",
  },
  {
    name: "Aerodrome",
    type: "dex",
    chains: ["base"],
    contracts: {
      Factory: "0x420DD381B31aEf6683db6B902084c0FF749e7590",
      Router: "0xcF77a3Ba9A5CA399B7c97c245442F7D47dD72fB7",
      Voter: "0x133bbC81c4900d76b81CfaC5Bf697E2f8deC2c61",
      veAerodrome: "0xA8021B2de83e79C5B51A958b3151e6401b35db55",
    },
    category: "Velodrome Fork (Base)",
    tvl: 500_000_000,
    website: "https://aerodrome.finance",
    auditStatus: "Vote-escrowed model - governance attack vector",
  },
];

export const ALL_PROTOCOLS = [...LENDING_PROTOCOLS, ...DEX_PROTOCOLS];

export function getProtocolByName(name: string): Protocol | undefined {
  return ALL_PROTOCOLS.find((p) => p.name.toLowerCase() === name.toLowerCase());
}

export function getProtocolsByType(type: ProtocolType): Protocol[] {
  return ALL_PROTOCOLS.filter((p) => p.type === type);
}

export function getProtocolsByChain(chain: string): Protocol[] {
  return ALL_PROTOCOLS.filter((p) => p.chains.includes(chain));
}
