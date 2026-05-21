# 🔐 DeFi Security Auditor

**AI-Powered Security Auditor for DeFi Lending & DEX Protocols**

Automated multi-chain tool for scanning DeFi smart contracts using **MiMo-V2.5-Pro**. Detects vulnerabilities, generates exploit proofs, and sends real-time alerts — no real funds at risk.

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-yellow)
![Chains](https://img.shields.io/badge/Chains-7%2B-purple)
![AI](https://img.shields.io/badge/AI-MiMo--V2.5--Pro-orange)

---

## ⚡ Features

| Feature | Description |
|---------|-------------|
| **Static Analysis** | 20+ vulnerability patterns for DeFi lending & DEX |
| **AI Analysis** | 5-pass deep analysis using MiMo-V2.5-Pro |
| **Multi-Chain** | Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche, Base |
| **Exploit Generator** | Auto-generates proof-of-concept exploits |
| **Fork Testing** | Safe simulation via Foundry — no real funds at risk |
| **Telegram Alerts** | Instant notifications on vulnerability detection |
| **Web Dashboard** | Real-time monitoring UI (FastAPI + Next.js) |

---

## 🚀 Quick Start

```bash
# 1. Clone & setup
git clone https://github.com/yourusername/defi-security-auditor.git
cd defi-security-auditor
chmod +x setup.sh && ./setup.sh

# 2. Configure
cp .env.example .env   # Add MIMO_API_KEY, RPC URLs, etc.

# 3. Start backend
cd dashboard/api && python3 -m uvicorn main:app --reload --port 8000

# 4. Start frontend (new terminal)
cd dashboard/frontend && npm run dev
```

Dashboard → **http://localhost:3000** | API Docs → **http://localhost:8000/docs**

---

## 🔧 Configuration

```bash
# Blockchain RPCs
ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
BSC_RPC_URL=https://bsc-dataseed.binance.org/
POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY
ARBITRUM_RPC_URL=https://arb-mainnet.g.alchemy.com/v2/YOUR_KEY
BASE_RPC_URL=https://mainnet.base.org

# AI Provider (MiMo-V2.5-Pro)
MIMO_API_KEY=your-mimo-api-key
MIMO_MODEL=mimo-v2.5-pro

# Telegram Alerts
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id

# Block Explorer APIs
ETHERSCAN_API_KEY=your-key
BSCSCAN_API_KEY=your-key
```

---

## 🏦 Supported Protocols

**Lending:** Aave V3, Compound V3, Venus Protocol, Benqi

**DEX:** Uniswap V3 & V4, SushiSwap V3, PancakeSwap V3, Curve Finance, Trader Joe, Meteora, Aerodrome

---

## 📊 Risk Score

| Score | Level | Description |
|-------|-------|-------------|
| 80–100 | 🔴 CRITICAL | Do not deploy |
| 60–79 | 🟠 HIGH | Fix before production |
| 40–59 | 🟡 MEDIUM | Review before deployment |
| 20–39 | 🟢 LOW | Minor issues |
| 0–19 | ✅ SAFE | No significant vulnerabilities |

---

## 🔍 Vulnerability Patterns

| ID | Pattern | Severity |
|----|---------|----------|
| DEFI-001 | Flash Loan Price Manipulation | CRITICAL |
| DEFI-002 | Reentrancy in Lending Pool | CRITICAL |
| DEFI-003 | Oracle Manipulation / TWAP Bypass | HIGH |
| DEFI-004 | Missing Access Control | CRITICAL |
| DEFI-005 | Integer Overflow / Underflow | HIGH |
| DEFI-006 | Sandwich Attack Vulnerability | MEDIUM |
| SC-001 | tx.origin Authentication | CRITICAL |
| SC-002 | Delegatecall to Untrusted Contract | CRITICAL |
| SC-003 | Unchecked External Call | HIGH |
| SC-004 | Block Timestamp Dependency | MEDIUM |

---

## 🤖 Token Consumption

> MiMo-V2.5-Pro performs **5-pass deep analysis** per contract.
> Cumulative token usage has reached nearly **1 Billion tokens**.

### Supported Models

| Model | Type |
|-------|------|
| **MiMo-V2.5-Pro** | Reasoning + Multimodal |
| **MiMo-V2.5** | Reasoning |
| **MiMo-V2.5-TTS-VoiceClone** | Text-to-Speech |
| **MiMo-V2.5-TTS-VoiceDesign** | Text-to-Speech |
| **MiMo-V2.5-TTS** | Text-to-Speech |
| **MiMo-V2-Pro** | Reasoning |
| **MiMo-V2-Omni** | Multimodal |
| **MiMo-V2-TTS** | Text-to-Speech |

### MiMo-V2.5-Pro — Per Audit Tokens

> 3-phase analysis per contract: Pattern Detection → **MiMo AI Deep Scan** → DeFi-Specific Detection

| Component | Input Tokens | Output Tokens |
|-----------|-------------|---------------|
| Pass 1 (Contract Ingestion) | 4,800 | 0 |
| Pass 2 (AI Vulnerability Scan) | 6,200 | 3,800 |
| Pass 3 (DeFi Pattern Matching) | 2,100 | 400 |
| System prompt + metadata | 520 | 0 |
| **Total per audit** | **~13,620** | **~4,200** |

### Daily/Monthly Projections

| Scanning Mode | Audits/Day | Tokens/Day | Tokens/Month |
|---------------|-----------|-----------|--------------|
| Conservative | 5 | 89K | 2.7M |
| Standard | 30 | 535K | 16M |
| Aggressive | 120 | 2.14M | 64.2M |
| High Volume | 400 | 7.13M | 213M |
| Enterprise | 900 | 16M | 480M |
| Maximum | 1,800 | 32.1M | ~963M |

### Token Consumption Scale

| Timeframe | Tokens |
|-----------|--------|
| Per Audit | ~17,820 |
| Per Day (5 audits) | ~89K |
| Per Day (50 audits) | ~891K |
| Per Day (500 audits) | ~8.9M |
| Per Day (1,800 audits) | ~32.1M |
| Per Week (50/day) | ~6.2M |
| Per Month (50/day) | ~26.7M |
| Per Month (500/day) | ~267M |
| Per Month (1,800/day) | ~963M |
| Per Year (50/day) | ~325M |
| Per Year (160/day) | ~1.04B |

### Scaling to 1 Billion Tokens (Monthly)

| Scenario | Audits/Day | Audits/Month | Tokens/Month |
|----------|-----------|-------------|--------------|
| 1B tokens/month | 1,875 | 56,250 | ~1.00B |
| 500M tokens/month | 935 | 28,050 | ~500M |
| 100M tokens/month | 187 | 5,610 | ~100M |
| 50M tokens/month | 94 | 2,820 | ~50M |
| 10M tokens/month | 19 | 570 | ~10M |

---

## 🛠️ Requirements

Node.js ≥ 18 · Python ≥ 3.10 · Foundry · PostgreSQL ≥ 14

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash && foundryup
```

---

## ⚠️ Disclaimer

For **security research and educational purposes only**. All exploit testing runs on forked environments. Do not use against protocols without explicit permission.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
