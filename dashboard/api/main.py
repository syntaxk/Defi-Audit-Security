from fastapi import FastAPI, HTTPException, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
import uuid
import asyncio

app = FastAPI(
    title="DeFi Security Auditor API",
    description="AI-powered security auditor for DeFi protocols",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============== Enums ==============

class ChainEnum(str, Enum):
    ethereum = "ethereum"
    bsc = "bsc"
    polygon = "polygon"
    arbitrum = "arbitrum"
    optimism = "optimism"
    avalanche = "avalanche"
    base = "base"
    solana = "solana"

class ProtocolTypeEnum(str, Enum):
    lending = "lending"
    dex = "dex"

class SeverityEnum(str, Enum):
    critical = "critical"
    high = "high"
    medium = "medium"
    low = "low"
    informational = "informational"

class ScanStatusEnum(str, Enum):
    pending = "pending"
    scanning = "scanning"
    completed = "completed"
    failed = "failed"

# ============== Models ==============

class ScanRequest(BaseModel):
    address: str = Field(..., description="Contract address to scan")
    chain: ChainEnum = Field(..., description="Blockchain network")
    deep_scan: bool = Field(default=True, description="Enable deep AI analysis")

class ProtocolScanRequest(BaseModel):
    protocol_name: Optional[str] = Field(None, description="Specific protocol name")
    protocol_type: Optional[ProtocolTypeEnum] = Field(None, description="Filter by type")
    chain: Optional[ChainEnum] = Field(None, description="Filter by chain")

class VulnerabilityResponse(BaseModel):
    id: str
    type: str
    severity: SeverityEnum
    title: str
    description: str
    affected_function: str
    affected_contract: str
    confidence: int
    impact: str
    recommendation: str
    cvss_score: Optional[float]

class ExploitResponse(BaseModel):
    id: str
    vulnerability_id: str
    contract_address: str
    chain: str
    type: str
    solidity_code: str
    test_script: str
    steps: List[str]
    estimated_gas: str
    risk_level: str

class ScanResultResponse(BaseModel):
    scan_id: str
    status: ScanStatusEnum
    address: str
    chain: str
    contract_name: Optional[str]
    vulnerabilities: List[VulnerabilityResponse]
    risk_score: int
    confidence: int
    exploits: List[ExploitResponse]
    created_at: datetime
    completed_at: Optional[datetime]

class TestResultResponse(BaseModel):
    exploit_id: str
    success: bool
    tx_hash: Optional[str]
    block_number: Optional[int]
    gas_used: Optional[str]
    error: Optional[str]
    details: List[str]
    timestamp: datetime

class DashboardStats(BaseModel):
    total_scans: int
    vulnerabilities_found: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    protocols_scanned: int
    chains_active: int

class ProtocolInfo(BaseModel):
    name: str
    type: ProtocolTypeEnum
    chains: List[str]
    contracts: Dict[str, str]
    category: str
    tvl: Optional[int]
    website: Optional[str]

# ============== In-memory storage (replace with DB) ==============

scans_db: Dict[str, dict] = {}
exploits_db: Dict[str, dict] = {}
test_results_db: Dict[str, dict] = {}

# ============== Protocol Data ==============

PROTOCOLS = {
    # Lending
    "aave_v3": ProtocolInfo(
        name="Aave V3",
        type="lending",
        chains=["ethereum", "polygon", "arbitrum", "optimism", "avalanche"],
        contracts={
            "Pool": "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
            "PoolDataProvider": "0x7B4EB56E7CD4b454BA8ff71E4518426c3398DDa",
        },
        category="Blue Chip",
        tvl=10_000_000_000,
        website="https://aave.com",
    ),
    "compound_v3": ProtocolInfo(
        name="Compound V3",
        type="lending",
        chains=["ethereum", "polygon", "arbitrum", "base"],
        contracts={
            "Comptroller": "0xc3d688B66703497DAA19211EEdff47f25384cdc3",
        },
        category="Blue Chip",
        tvl=2_000_000_000,
        website="https://compound.finance",
    ),
    "venus": ProtocolInfo(
        name="Venus Protocol",
        type="lending",
        chains=["bsc"],
        contracts={
            "Comptroller": "0xfD36E2c43651Df05e5881dA33bA852d4bC56c891",
        },
        category="BSC Blue Chip",
        tvl=500_000_000,
        website="https://venus.io",
    ),
    # DEX
    "uniswap_v3": ProtocolInfo(
        name="Uniswap V3",
        type="dex",
        chains=["ethereum", "polygon", "arbitrum", "optimism"],
        contracts={
            "Factory": "0x1F98431c8aD98523631AE4a59f267346ea31F984",
            "Router": "0xE592427A0AEce92De3Edee1F18E0157C05861564",
        },
        category="Blue Chip",
        tvl=5_000_000_000,
        website="https://uniswap.org",
    ),
    "uniswap_v4": ProtocolInfo(
        name="Uniswap V4",
        type="dex",
        chains=["ethereum"],
        contracts={
            "PoolManager": "0x0000000000000000000000000000000000000000",
        },
        category="Blue Chip",
        tvl=2_000_000_000,
        website="https://uniswap.org",
    ),
    "meteora": ProtocolInfo(
        name="Meteora",
        type="dex",
        chains=["solana", "ethereum", "bsc"],
        contracts={
            "DLMM_Pool": "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo",
        },
        category="Dynamic Pools",
        tvl=800_000_000,
        website="https://meteora.ag",
    ),
    "aerodrome": ProtocolInfo(
        name="Aerodrome",
        type="dex",
        chains=["base"],
        contracts={
            "Factory": "0x420DD381B31aEf6683db6B902084c0FF749e7590",
            "Router": "0xcF77a3Ba9A5CA399B7c97c245442F7D47dD72fB7",
            "Voter": "0x133bbC81c4900d76b81CfaC5Bf697E2f8deC2c61",
        },
        category="Velodrome Fork (Base)",
        tvl=500_000_000,
        website="https://aerodrome.finance",
    ),
}

# ============== Background Tasks ==============

async def run_scan_task(scan_id: str, address: str, chain: str, deep_scan: bool):
    """Background task to run security scan"""
    scans_db[scan_id]["status"] = "scanning"
    
    try:
        # Simulate scanning process
        await asyncio.sleep(2)
        
        # Simulated vulnerabilities based on contract patterns
        vulnerabilities = [
            {
                "id": str(uuid.uuid4()),
                "type": "reentrancy",
                "severity": "critical",
                "title": "Potential Reentrancy Attack",
                "description": "Function makes external call before state update",
                "affected_function": "withdraw",
                "affected_contract": "MainContract",
                "confidence": 85,
                "impact": "Protocol funds can be drained through recursive calls",
                "recommendation": "Use reentrancy guard and check-effects-interactions pattern",
                "cvss_score": 9.5,
            },
            {
                "id": str(uuid.uuid4()),
                "type": "oracle_manipulation",
                "severity": "critical",
                "title": "Oracle Manipulation Vulnerability",
                "description": "Contract uses DEX price as oracle without TWAP",
                "affected_function": "getPrice",
                "affected_contract": "PriceOracle",
                "confidence": 90,
                "impact": "Price can be manipulated via flash loans",
                "recommendation": "Use Chainlink oracle or implement TWAP",
                "cvss_score": 9.0,
            },
            {
                "id": str(uuid.uuid4()),
                "type": "access_control",
                "severity": "high",
                "title": "Missing Access Control",
                "description": "Critical function lacks proper access modifier",
                "affected_function": "emergencyWithdraw",
                "affected_contract": "Admin",
                "confidence": 75,
                "impact": "Unauthorized users can drain funds",
                "recommendation": "Add onlyOwner modifier",
                "cvss_score": 7.5,
            },
        ]
        
        # Calculate risk score
        risk_score = sum(
            40 if v["severity"] == "critical" else
            25 if v["severity"] == "high" else
            15 if v["severity"] == "medium" else 5
            for v in vulnerabilities
        )
        
        exploits = [
            {
                "id": str(uuid.uuid4()),
                "vulnerability_id": vulnerabilities[0]["id"],
                "contract_address": address,
                "chain": chain,
                "type": "reentrancy",
                "solidity_code": "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.0;\n\ncontract ReentrancyExploit {\n    address public target;\n    uint256 public count;\n\n    constructor(address _target) {\n        target = _target;\n    }\n\n    function exploit() external {\n        (bool success, ) = target.call(\n            abi.encodeWithSignature(\"withdraw(uint256)\", 1 ether)\n        );\n        require(success, \"Exploit failed\");\n    }\n\n    fallback() external {\n        if (count < 1) {\n            count++;\n            (bool success, ) = target.call(\n                abi.encodeWithSignature(\"withdraw(uint256)\", 1 ether)\n            );\n            require(success, \"Reentrancy failed\");\n        }\n    }\n}",
                "test_script": "forge test --match-test testExploit -vvv",
                "steps": [
                    "Deploy exploit contract with target address",
                    "Call exploit() function",
                    "Re-enter during callback",
                    "Repeat until drained",
                ],
                "estimated_gas": "500,000",
                "risk_level": "dangerous",
            }
        ]
        
        scans_db[scan_id].update({
            "status": "completed",
            "contract_name": "SampleContract",
            "vulnerabilities": vulnerabilities,
            "risk_score": min(risk_score, 100),
            "confidence": 83,
            "exploits": exploits,
            "completed_at": datetime.now().isoformat(),
        })
        
    except Exception as e:
        scans_db[scan_id]["status"] = "failed"
        scans_db[scan_id]["error"] = str(e)

# ============== API Endpoints ==============

@app.get("/", tags=["Root"])
async def root():
    return {
        "name": "DeFi Security Auditor API",
        "version": "1.0.0",
        "status": "running",
    }

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

# ---- Scan Endpoints ----

@app.post("/api/v1/scan", response_model=ScanResultResponse, tags=["Scan"])
async def create_scan(request: ScanRequest, background_tasks: BackgroundTasks):
    """Create a new security scan for a contract"""
    scan_id = str(uuid.uuid4())
    
    scans_db[scan_id] = {
        "scan_id": scan_id,
        "status": "pending",
        "address": request.address,
        "chain": request.chain.value,
        "contract_name": None,
        "vulnerabilities": [],
        "risk_score": 0,
        "confidence": 0,
        "exploits": [],
        "created_at": datetime.now().isoformat(),
        "completed_at": None,
    }
    
    # Start background scan
    background_tasks.add_task(
        run_scan_task, scan_id, request.address, request.chain.value, request.deep_scan
    )
    
    return scans_db[scan_id]

@app.get("/api/v1/scan/{scan_id}", response_model=ScanResultResponse, tags=["Scan"])
async def get_scan(scan_id: str):
    """Get scan result by ID"""
    if scan_id not in scans_db:
        raise HTTPException(status_code=404, detail="Scan not found")
    return scans_db[scan_id]

@app.get("/api/v1/scans", tags=["Scan"])
async def list_scans(
    status: Optional[ScanStatusEnum] = None,
    chain: Optional[ChainEnum] = None,
    limit: int = Query(default=50, le=100),
):
    """List all scans with optional filters"""
    scans = list(scans_db.values())
    
    if status:
        scans = [s for s in scans if s["status"] == status.value]
    if chain:
        scans = [s for s in scans if s["chain"] == chain.value]
    
    return {
        "total": len(scans),
        "scans": scans[:limit],
    }

@app.delete("/api/v1/scan/{scan_id}", tags=["Scan"])
async def delete_scan(scan_id: str):
    """Delete a scan"""
    if scan_id not in scans_db:
        raise HTTPException(status_code=404, detail="Scan not found")
    del scans_db[scan_id]
    return {"message": "Scan deleted"}

# ---- Exploit Endpoints ----

@app.get("/api/v1/exploits", tags=["Exploits"])
async def list_exploits(
    chain: Optional[ChainEnum] = None,
    severity: Optional[SeverityEnum] = None,
):
    """List all generated exploits"""
    all_exploits = []
    for scan in scans_db.values():
        all_exploits.extend(scan.get("exploits", []))
    
    if chain:
        all_exploits = [e for e in all_exploits if e["chain"] == chain.value]
    if severity:
        # Filter by vulnerability severity
        pass
    
    return {
        "total": len(all_exploits),
        "exploits": all_exploits,
    }

@app.get("/api/v1/exploit/{exploit_id}", tags=["Exploits"])
async def get_exploit(exploit_id: str):
    """Get exploit details"""
    for scan in scans_db.values():
        for exploit in scan.get("exploits", []):
            if exploit["id"] == exploit_id:
                return exploit
    raise HTTPException(status_code=404, detail="Exploit not found")

# ---- Test Endpoints ----

@app.post("/api/v1/test-exploit/{exploit_id}", tags=["Testing"])
async def test_exploit(exploit_id: str):
    """Test exploit on forked chain"""
    for scan in scans_db.values():
        for exploit in scan.get("exploits", []):
            if exploit["id"] == exploit_id:
                # Simulate test result
                test_result = {
                    "exploit_id": exploit_id,
                    "success": True,
                    "tx_hash": "0x" + "a" * 64,
                    "block_number": 18500000,
                    "gas_used": "450,000",
                    "error": None,
                    "details": [
                        f"Forking {exploit['chain']} mainnet...",
                        "Deploying exploit contract...",
                        "Executing exploit...",
                        "✅ VULNERABILITY CONFIRMED",
                    ],
                    "timestamp": datetime.now().isoformat(),
                }
                test_results_db[exploit_id] = test_result
                return test_result
    
    raise HTTPException(status_code=404, detail="Exploit not found")

@app.get("/api/v1/test-result/{exploit_id}", tags=["Testing"])
async def get_test_result(exploit_id: str):
    """Get test result for an exploit"""
    if exploit_id not in test_results_db:
        raise HTTPException(status_code=404, detail="Test result not found")
    return test_results_db[exploit_id]

# ---- Protocol Endpoints ----

@app.get("/api/v1/protocols", tags=["Protocols"])
async def list_protocols(
    type: Optional[ProtocolTypeEnum] = None,
    chain: Optional[ChainEnum] = None,
):
    """List supported DeFi protocols"""
    protocols = list(PROTOCOLS.values())
    
    if type:
        protocols = [p for p in protocols if p.type == type.value]
    if chain:
        protocols = [p for p in protocols if chain.value in p.chains]
    
    return {
        "total": len(protocols),
        "protocols": protocols,
    }

@app.get("/api/v1/protocol/{protocol_name}", tags=["Protocols"])
async def get_protocol(protocol_name: str):
    """Get protocol details"""
    protocol = PROTOCOLS.get(protocol_name.lower().replace(" ", "_"))
    if not protocol:
        raise HTTPException(status_code=404, detail="Protocol not found")
    return protocol

@app.post("/api/v1/scan-protocol", tags=["Protocols"])
async def scan_protocol(request: ProtocolScanRequest, background_tasks: BackgroundTasks):
    """Scan all contracts of a protocol"""
    results = []
    
    for name, protocol in PROTOCOLS.items():
        if request.protocol_name and protocol.name != request.protocol_name:
            continue
        if request.protocol_type and protocol.type != request.protocol_type.value:
            continue
        if request.chain and request.chain.value not in protocol.chains:
            continue
        
        # Scan each contract
        for contract_name, address in protocol.contracts.items():
            if request.chain and request.chain.value not in protocol.chains:
                continue
            
            chain = request.chain.value if request.chain else protocol.chains[0]
            scan_id = str(uuid.uuid4())
            
            scans_db[scan_id] = {
                "scan_id": scan_id,
                "status": "pending",
                "address": address,
                "chain": chain,
                "contract_name": f"{protocol.name} - {contract_name}",
                "vulnerabilities": [],
                "risk_score": 0,
                "confidence": 0,
                "exploits": [],
                "created_at": datetime.now().isoformat(),
                "completed_at": None,
            }
            
            background_tasks.add_task(run_scan_task, scan_id, address, chain, True)
            results.append({"scan_id": scan_id, "protocol": protocol.name, "contract": contract_name})
    
    return {"message": f"Started {len(results)} scans", "scans": results}

# ---- Dashboard Endpoints ----

@app.get("/api/v1/dashboard/stats", response_model=DashboardStats, tags=["Dashboard"])
async def get_dashboard_stats():
    """Get dashboard statistics"""
    all_vulns = []
    protocols_scanned = set()
    chains_active = set()
    
    for scan in scans_db.values():
        all_vulns.extend(scan.get("vulnerabilities", []))
        if scan.get("contract_name"):
            protocols_scanned.add(scan["contract_name"])
        chains_active.add(scan["chain"])
    
    severity_counts = {}
    for vuln in all_vulns:
        sev = vuln["severity"]
        severity_counts[sev] = severity_counts.get(sev, 0) + 1
    
    return DashboardStats(
        total_scans=len(scans_db),
        vulnerabilities_found=len(all_vulns),
        critical_count=severity_counts.get("critical", 0),
        high_count=severity_counts.get("high", 0),
        medium_count=severity_counts.get("medium", 0),
        low_count=severity_counts.get("low", 0),
        protocols_scanned=len(protocols_scanned),
        chains_active=len(chains_active),
    )

@app.get("/api/v1/dashboard/recent", tags=["Dashboard"])
async def get_recent_scans(limit: int = Query(default=10, le=50)):
    """Get recent scans"""
    scans = sorted(
        scans_db.values(),
        key=lambda x: x["created_at"],
        reverse=True,
    )[:limit]
    return {"scans": scans}

@app.get("/api/v1/dashboard/vulnerabilities", tags=["Dashboard"])
async def get_vulnerability_summary():
    """Get vulnerability summary by type and severity"""
    all_vulns = []
    for scan in scans_db.values():
        all_vulns.extend(scan.get("vulnerabilities", []))
    
    by_type = {}
    by_severity = {}
    
    for vuln in all_vulns:
        vtype = vuln["type"]
        severity = vuln["severity"]
        
        by_type[vtype] = by_type.get(vtype, 0) + 1
        by_severity[severity] = by_severity.get(severity, 0) + 1
    
    return {
        "by_type": by_type,
        "by_severity": by_severity,
        "total": len(all_vulns),
    }

# ---- Chain Endpoints ----

@app.get("/api/v1/chains", tags=["Chains"])
async def list_chains():
    """List supported blockchain networks"""
    return {
        "chains": [
            {"id": 1, "name": "Ethereum", "short": "ETH", "type": "evm"},
            {"id": 56, "name": "BNB Smart Chain", "short": "BSC", "type": "evm"},
            {"id": 137, "name": "Polygon", "short": "MATIC", "type": "evm"},
            {"id": 42161, "name": "Arbitrum One", "short": "ARB", "type": "evm"},
            {"id": 10, "name": "Optimism", "short": "OP", "type": "evm"},
            {"id": 43114, "name": "Avalanche", "short": "AVAX", "type": "evm"},
            {"id": 8453, "name": "Base", "short": "BASE", "type": "evm"},
            {"id": 0, "name": "Solana", "short": "SOL", "type": "non-evm"},
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
