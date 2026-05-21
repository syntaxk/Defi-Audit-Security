#!/bin/bash
# generate-report.sh - Generate a markdown report from a scan result
# Usage: ./scripts/generate-report.sh <scan_id> [output_file]
# Example: ./scripts/generate-report.sh abc123 report.md

set -e

API_URL="${API_URL:-http://localhost:8000}"
SCAN_ID="${1:-}"
OUTPUT="${2:-reports/scan-$SCAN_ID.md}"

if [ -z "$SCAN_ID" ]; then
    echo "Usage: $0 <scan_id> [output_file]"
    echo ""
    echo "Available scans:"
    curl -sf "$API_URL/api/v1/scans" | jq -r '.scans[] | "  \(.scan_id) | \(.address) | \(.chain) | \(.status)"'
    exit 1
fi

echo "Fetching scan $SCAN_ID..."
SCAN=$(curl -sf "$API_URL/api/v1/scan/$SCAN_ID")

if [ -z "$SCAN" ] || [ "$SCAN" = "null" ]; then
    echo "ERROR: Scan not found: $SCAN_ID"
    exit 1
fi

# Extract fields
ADDRESS=$(echo "$SCAN" | jq -r '.address')
CHAIN=$(echo "$SCAN" | jq -r '.chain')
STATUS=$(echo "$SCAN" | jq -r '.status')
RISK_SCORE=$(echo "$SCAN" | jq -r '.risk_score')
CONFIDENCE=$(echo "$SCAN" | jq -r '.confidence')
CONTRACT_NAME=$(echo "$SCAN" | jq -r '.contract_name // "Unknown"')
VULN_COUNT=$(echo "$SCAN" | jq -r '.vulnerabilities | length')
CRITICAL=$(echo "$SCAN" | jq '[.vulnerabilities[] | select(.severity=="critical")] | length')
HIGH=$(echo "$SCAN" | jq '[.vulnerabilities[] | select(.severity=="high")] | length')
MEDIUM=$(echo "$SCAN" | jq '[.vulnerabilities[] | select(.severity=="medium")] | length')
LOW=$(echo "$SCAN" | jq '[.vulnerabilities[] | select(.severity=="low")] | length')

# Generate report
mkdir -p "$(dirname "$OUTPUT")"

cat > "$OUTPUT" << REPORT
# Security Audit Report

## $CONTRACT_NAME - Smart Contract Security Assessment

**Date:** $(date +%Y-%m-%d)
**Auditor:** DeFi Security Auditor (AI-Powered)
**Chain:** $CHAIN
**Risk Score:** $RISK_SCORE/100
**Contract:** $ADDRESS

---

## Executive Summary

- **Total Vulnerabilities Found:** $VULN_COUNT
- **Critical:** $CRITICAL
- **High:** $HIGH
- **Medium:** $MEDIUM
- **Low:** $LOW

---

## Findings

REPORT

# Add each vulnerability
echo "$SCAN" | jq -r '.vulnerabilities[] | "
### \(.title)

| Field | Value |
|-------|-------|
| Severity | \(.severity) |
| CVSS | \(.cvss_score // "N/A") |
| Confidence | \(.confidence)% |
| Function | \(.affected_function // "N/A") |

**Description:** \(.description)

**Recommendation:** \(.recommendation // "N/A")

---
"' >> "$OUTPUT"

echo "Report generated: $OUTPUT"
