#!/bin/bash
# AI Meeting Board — Start Script
# Usage: ./start.sh

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

echo ""
echo "🏛️  AI Meeting Board — Local Startup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# ── Backend ──
echo ""
echo "📡 Starting Python backend (FastAPI)..."

if ! command -v python3 &>/dev/null; then
  echo "❌ Python 3 not found. Please install Python 3.10+"
  exit 1
fi

cd "$BACKEND"

# Create venv if needed
if [ ! -d "venv" ]; then
  echo "   Creating virtual environment..."
  python3 -m venv venv
fi

source venv/bin/activate
echo "   Installing requirements..."
pip install -q -r requirements.txt

echo "   ✅ Backend ready at: http://localhost:8000"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# ── Frontend ──
echo ""
echo "🎨 Starting Next.js frontend..."
cd "$FRONTEND"

if [ ! -d "node_modules" ]; then
  echo "   Installing npm packages..."
  npm install -q
fi

echo "   ✅ Frontend starting at: http://localhost:3000"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ AI Meeting Board is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all servers."
echo ""

# Trap Ctrl+C and cleanup
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM

wait
