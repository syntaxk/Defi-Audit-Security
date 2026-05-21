#!/bin/bash
# setup.sh - Full project setup script
# Usage: ./scripts/setup.sh

set -e

echo "=== DeFi Security Auditor - Setup ==="
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo "ERROR: Node.js 18+ required (found v$(node -v))"
        exit 1
    fi
    echo "Node.js: $(node -v)"
else
    echo "ERROR: Node.js not found. Install from https://nodejs.org"
    exit 1
fi

# Check Python
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
    echo "Python: $PYTHON_VERSION"
else
    echo "WARNING: Python3 not found. Dashboard API will not work."
fi

# Check Foundry (optional)
if command -v forge &> /dev/null; then
    echo "Foundry: $(forge --version)"
else
    echo "INFO: Foundry not found. Fork testing will use simulation mode."
fi

echo ""

# Create .env if not exists
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "Please edit .env with your API keys before running."
else
    echo ".env already exists."
fi
echo ""

# Install root dependencies
echo "Installing root dependencies..."
npm install
echo ""

# Install Python dependencies
if command -v pip3 &> /dev/null; then
    echo "Installing Python dependencies..."
    pip3 install -r dashboard/api/requirements.txt
    echo ""
fi

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd dashboard/frontend && npm install && cd ../..
echo ""

# Verify setup
echo "=== Setup Complete ==="
echo ""
echo "To start the project:"
echo "  1. Edit .env with your API keys"
echo "  2. Start API: cd dashboard/api && uvicorn main:app --reload"
echo "  3. Start Frontend: cd dashboard/frontend && npm run dev"
echo "  4. Open http://localhost:3000"
echo ""
echo "CLI usage:"
echo "  npm run scan <address> <chain>"
echo "  npm run scan-all"
