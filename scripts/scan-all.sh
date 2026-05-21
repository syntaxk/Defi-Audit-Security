#!/bin/bash
# scan-all.sh - Batch scan all configured protocols via the API
# Usage: ./scripts/scan-all.sh [chain]
# Example: ./scripts/scan-all.sh ethereum

set -e

API_URL="${API_URL:-http://localhost:8000}"
CHAIN_FILTER="${1:-}"

echo "=== DeFi Security Auditor - Batch Scanner ==="
echo "API: $API_URL"
[ -n "$CHAIN_FILTER" ] && echo "Chain filter: $CHAIN_FILTER"
echo ""

# Check API health
echo "Checking API health..."
HEALTH=$(curl -sf "$API_URL/health" 2>/dev/null)
if [ $? -ne 0 ]; then
    echo "ERROR: API is not reachable at $API_URL"
    echo "Start the API with: cd dashboard/api && uvicorn main:app --reload"
    exit 1
fi
echo "API is healthy."
echo ""

# Get protocols list
echo "Fetching protocols..."
PROTOCOLS=$(curl -sf "$API_URL/api/v1/protocols")
PROTOCOL_NAMES=$(echo "$PROTOCOLS" | jq -r '.protocols[].name')

TOTAL=$(echo "$PROTOCOL_NAMES" | wc -l | tr -d ' ')
echo "Found $TOTAL protocols to scan."
echo ""

# Scan each protocol
COUNT=0
for name in $PROTOCOL_NAMES; do
    COUNT=$((COUNT + 1))
    echo "[$COUNT/$TOTAL] Scanning: $name"

    BODY="{\"protocol\":\"$name\""
    [ -n "$CHAIN_FILTER" ] && BODY="$BODY,\"chain\":\"$CHAIN_FILTER\""
    BODY="$BODY}"

    RESULT=$(curl -sf -X POST "$API_URL/api/v1/scan-protocol" \
        -H "Content-Type: application/json" \
        -d "$BODY" 2>/dev/null)

    if [ $? -eq 0 ]; then
        SCAN_ID=$(echo "$RESULT" | jq -r '.scan_id // "unknown"')
        echo "  Scan ID: $SCAN_ID"
    else
        echo "  WARNING: Failed to scan $name"
    fi

    # Rate limit: wait between scans
    sleep 2
done

echo ""
echo "=== Batch scan complete ==="
echo "View results at: $API_URL"
