#!/bin/bash

echo "🚀 DeFi Security Auditor - Setup Script"
echo "========================================"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.9+"
    exit 1
fi

echo "✅ Python3 found: $(python3 --version)"

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
cd dashboard/api
pip3 install -r requirements.txt
cd ../..

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd dashboard/frontend
npm install
cd ../..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 To run the project:"
echo ""
echo "1. Start Backend (Terminal 1):"
echo "   cd dashboard/api"
echo "   python3 -m uvicorn main:app --reload --port 8000"
echo ""
echo "2. Start Frontend (Terminal 2):"
echo "   cd dashboard/frontend"
echo "   npm run dev"
echo ""
echo "3. Open browser:"
echo "   http://localhost:3000"
echo ""
echo "📚 API Documentation:"
echo "   http://localhost:8000/docs"
