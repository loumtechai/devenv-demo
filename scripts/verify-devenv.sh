#!/usr/bin/env bash
set -euo pipefail

# Verification script: exercises every devenv command against this project.
# Run from the repo root: ./scripts/verify-devenv.sh

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass=0
fail=0

step() {
  echo ""
  echo -e "${YELLOW}▸ $1${NC}"
}

ok() {
  echo -e "  ${GREEN}✓ $1${NC}"
  ((pass++))
}

err() {
  echo -e "  ${RED}✗ $1${NC}"
  ((fail++))
}

run_cmd() {
  local desc="$1"
  shift
  if "$@" > /dev/null 2>&1; then
    ok "$desc"
  else
    err "$desc — command failed: $*"
  fi
}

echo "========================================="
echo " devenv-demo verification"
echo "========================================="

# --- Configuration validation ---
step "Validate configuration"
run_cmd "devenv validate" devenv validate

step "Doctor check"
run_cmd "devenv doctor" devenv doctor

# --- Dry run ---
step "Dry run (orchestration plan)"
run_cmd "devenv up --dry-run" devenv up --dry-run

# --- Start services ---
step "Start all services"
if devenv up; then
  ok "devenv up"
else
  err "devenv up failed"
  echo "Cannot continue without running services."
  exit 1
fi

# --- Health checks ---
step "Health checks"
run_cmd "devenv health" devenv health

sleep 2

if curl -sf http://localhost:10000/health > /dev/null 2>&1; then
  ok "API health endpoint responds"
else
  err "API health endpoint not reachable"
fi

# --- API smoke test ---
step "API smoke test"

todos=$(curl -sf http://localhost:10000/todos 2>/dev/null || echo "FAIL")
if [ "$todos" != "FAIL" ]; then
  ok "GET /todos"
else
  err "GET /todos failed"
fi

created=$(curl -sf -X POST http://localhost:10000/todos \
  -H 'Content-Type: application/json' \
  -d '{"title":"Verify test"}' 2>/dev/null || echo "FAIL")
if [ "$created" != "FAIL" ]; then
  ok "POST /todos (create)"
else
  err "POST /todos failed"
fi

# --- Logs ---
step "Structured logs"
if devenv logs --raw 2>&1 | head -5 | grep -q '{'; then
  ok "devenv logs --raw shows JSON"
else
  # logs might be empty early on, just check command works
  run_cmd "devenv logs (command runs)" devenv logs --raw --tail 1
fi

# --- Launch status ---
step "Launch targets"
run_cmd "devenv launch status" devenv launch status

# --- Tunnel status ---
step "Tunnel"
run_cmd "devenv tunnel status" devenv tunnel status || true

# --- Mode ---
step "Mode switching"
run_cmd "devenv mode api" devenv mode api || true

# --- Repair ---
step "Repair"
run_cmd "devenv repair" devenv repair || true

# --- Restart ---
step "Restart a service"
run_cmd "devenv restart api" devenv restart api

# --- Shutdown ---
step "Shutdown"
run_cmd "devenv down" devenv down

# --- Summary ---
echo ""
echo "========================================="
echo -e " Results: ${GREEN}${pass} passed${NC}, ${RED}${fail} failed${NC}"
echo "========================================="

if [ "$fail" -gt 0 ]; then
  exit 1
fi
