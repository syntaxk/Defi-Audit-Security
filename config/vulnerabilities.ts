import { z } from "zod";

export const SeveritySchema = z.enum(["critical", "high", "medium", "low", "informational"]);
export type Severity = z.infer<typeof SeveritySchema>;

export const VulnerabilityTypeSchema = z.enum([
  "reentrancy",
  "integer_overflow",
  "integer_underflow",
  "flash_loan_attack",
  "oracle_manipulation",
  "price_manipulation",
  "access_control",
  "front_running",
  "denial_of_service",
  "unchecked_return_value",
  "tx_origin_authentication",
  "unchecked_external_call",
  "delegatecall_injection",
  "storage_collision",
  "proxy_upgrade_vulnerability",
  "governance_attack",
  "flash_loan_price_manipulation",
  "sandwich_attack",
  "liquidity_drain",
  "yield_vulnerability",
]);
export type VulnerabilityType = z.infer<typeof VulnerabilityTypeSchema>;

export const VulnerabilitySchema = z.object({
  id: z.string(),
  type: VulnerabilityTypeSchema,
  severity: SeveritySchema,
  title: z.string(),
  description: z.string(),
  affectedFunction: z.string(),
  affectedContract: z.string(),
  confidence: z.number().min(0).max(100),
  impact: z.string(),
  recommendation: z.string(),
  cweId: z.string().optional(),
  cvssScore: z.number().min(0).max(10).optional(),
});

export type Vulnerability = z.infer<typeof VulnerabilitySchema>;

// Vulnerability pattern definitions for detection
export const VULNERABILITY_PATTERNS: Record<VulnerabilityType, {
  name: string;
  severity: Severity;
  description: string;
  detectionPatterns: string[];
  defiContext: string[];
}> = {
  reentrancy: {
    name: "Reentrancy Attack",
    severity: "critical",
    description: "Function makes external call before state update, allowing re-entry",
    detectionPatterns: [
      "\\.call\\{.*value.*\\}\\(",
      "\\.call\\.value\\(",
      "send\\(",
      "transfer\\(",
    ],
    defiContext: [
      "withdraw",
      "claimReward",
      "withdrawCollateral",
      "redeem",
      "burn",
    ],
  },
  integer_overflow: {
    name: "Integer Overflow",
    severity: "high",
    description: "Arithmetic operation exceeds maximum value",
    detectionPatterns: [
      "\\+ *\\d+",
      "\\* *\\d+",
      "\\- *\\d+",
    ],
    defiContext: [
      "calculateInterest",
      "computeReward",
      "updateBalance",
      "accrueYield",
    ],
  },
  integer_underflow: {
    name: "Integer Underflow",
    severity: "high",
    description: "Arithmetic operation goes below zero",
    detectionPatterns: [
      "\\- *\\d+",
    ],
    defiContext: [
      "withdraw",
      "transfer",
      "burn",
      "repay",
    ],
  },
  flash_loan_attack: {
    name: "Flash Loan Attack Vector",
    severity: "critical",
    description: "Protocol vulnerable to flash loan manipulation",
    detectionPatterns: [
      "flashLoan",
      "flashBorrow",
      "borrow.*callback",
    ],
    defiContext: [
      "oracle",
      "price",
      "liquidat",
      "collateral",
    ],
  },
  oracle_manipulation: {
    name: "Oracle Manipulation",
    severity: "critical",
    description: "Price oracle can be manipulated",
    detectionPatterns: [
      "getReserves",
      "balanceOf",
      "totalSupply",
      "getAmountOut",
      "quote",
    ],
    defiContext: [
      "price",
      "oracle",
      "twap",
      "chainlink",
    ],
  },
  price_manipulation: {
    name: "Price Manipulation",
    severity: "critical",
    description: "Token price can be manipulated through large trades",
    detectionPatterns: [
      "swap",
      "getAmountOut",
      "getAmountsOut",
      "getReserves",
    ],
    defiContext: [
      "mint",
      "burn",
      "addLiquidity",
      "removeLiquidity",
    ],
  },
  access_control: {
    name: "Access Control Vulnerability",
    severity: "high",
    description: "Critical function lacks proper access control",
    detectionPatterns: [
      "function.*public",
      "function.*external",
      "onlyOwner",
      "require\\(msg\\.sender",
    ],
    defiContext: [
      "pause",
      "unpause",
      "upgrade",
      "withdrawFees",
      "emergency",
    ],
  },
  front_running: {
    name: "Front-Running Vulnerability",
    severity: "medium",
    description: "Transaction can be front-run by MEV bots",
    detectionPatterns: [
      "swap",
      "trade",
      "execute",
      "fillOrder",
    ],
    defiContext: [
      "slippage",
      "deadline",
      "minAmount",
    ],
  },
  denial_of_service: {
    name: "Denial of Service",
    severity: "medium",
    description: "Function can be blocked by malicious actors",
    detectionPatterns: [
      "require.*>.*0",
      "require.*!=",
      "require.*<",
    ],
    defiContext: [
      "withdraw",
      "claim",
      "redeem",
    ],
  },
  unchecked_return_value: {
    name: "Unchecked Return Value",
    severity: "medium",
    description: "Return value from external call not checked",
    detectionPatterns: [
      "\\.call\\(",
      "\\.delegatecall\\(",
    ],
    defiContext: [
      "transfer",
      "send",
      "call",
    ],
  },
  tx_origin_authentication: {
    name: "tx.origin Authentication",
    severity: "high",
    description: "Using tx.origin for authentication is vulnerable to phishing",
    detectionPatterns: [
      "tx\\.origin",
    ],
    defiContext: [
      "admin",
      "owner",
      "authenticate",
    ],
  },
  unchecked_external_call: {
    name: "Unchecked External Call",
    severity: "medium",
    description: "External call result not validated",
    detectionPatterns: [
      "\\.call\\{",
      "\\.staticcall\\(",
    ],
    defiContext: [
      "callback",
      "receive",
      "fallback",
    ],
  },
  delegatecall_injection: {
    name: "Delegatecall Injection",
    severity: "critical",
    description: "Untrusted delegatecall can execute arbitrary code",
    detectionPatterns: [
      "\\.delegatecall\\(",
    ],
    defiContext: [
      "upgrade",
      "execute",
      "proxy",
    ],
  },
  storage_collision: {
    name: "Storage Collision",
    severity: "critical",
    description: "Proxy and implementation storage slots conflict",
    detectionPatterns: [
      "upgradeable",
      "proxy",
      "implementation",
    ],
    defiContext: [
      "initialize",
      "upgrade",
      "setImplementation",
    ],
  },
  proxy_upgrade_vulnerability: {
    name: "Proxy Upgrade Vulnerability",
    severity: "critical",
    description: "Proxy upgrade mechanism can be exploited",
    detectionPatterns: [
      "upgradeTo",
      "upgradeToAndCall",
      "changeAdmin",
    ],
    defiContext: [
      "proxy",
      "beacon",
      "diamond",
    ],
  },
  governance_attack: {
    name: "Governance Attack",
    severity: "high",
    description: "Governance can be manipulated to pass malicious proposals",
    detectionPatterns: [
      "propose",
      "vote",
      "execute",
      "delegate",
    ],
    defiContext: [
      "governance",
      "voting",
      "proposal",
    ],
  },
  flash_loan_price_manipulation: {
    name: "Flash Loan Price Manipulation",
    severity: "critical",
    description: "Flash loan used to manipulate price within single transaction",
    detectionPatterns: [
      "flashLoan",
      "getReserves",
      "getAmountOut",
    ],
    defiContext: [
      "oracle",
      "price",
      "liquidation",
    ],
  },
  sandwich_attack: {
    name: "Sandwich Attack",
    severity: "medium",
    description: "Transaction can be sandwiched for profit extraction",
    detectionPatterns: [
      "swap",
      "trade",
      "execute",
    ],
    defiContext: [
      "slippage",
      "deadline",
    ],
  },
  liquidity_drain: {
    name: "Liquidity Drain",
    severity: "critical",
    description: "Protocol liquidity can be drained through exploit",
    detectionPatterns: [
      "withdraw",
      "removeLiquidity",
      "burn",
    ],
    defiContext: [
      "pool",
      "liquidity",
      "reserve",
    ],
  },
  yield_vulnerability: {
    name: "Yield Vulnerability",
    severity: "high",
    description: "Yield calculation can be manipulated",
    detectionPatterns: [
      "calculateYield",
      "accrueInterest",
      "updateIndex",
    ],
    defiContext: [
      "yield",
      "interest",
      "reward",
    ],
  },
};
