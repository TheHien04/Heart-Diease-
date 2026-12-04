#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${HEART_DASHBOARD_PORT:-5500}"
BASE_URL="http://127.0.0.1:${PORT}"
SERVER_PID=""
SERVER_LOG="$(mktemp -t heart-disease-http.XXXXXX)"
cleanup() {
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$SERVER_LOG"
}
trap cleanup EXIT

echo "[1/8] Rebuilding preserved data copies and research audit"
python3 scripts/preprocess_heart_disease.py
python3 scripts/build_research_audit.py
python3 scripts/test_research_audit.py

echo "[2/8] Validating data contract and statistical invariants"
python3 scripts/validate_data_contract.py \
  --contract contracts/heart_disease_data_contract.json \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv"
python3 scripts/check_statistical_sanity.py \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv" \
  --min-total 1000 --min-segment 100 --max-ci-width-pts 6

echo "[3/8] Checking notebook hygiene and Python syntax"
bash scripts/check_notebook_hygiene.sh \
  "Dataset & Preprocessing/Preprocessing.ipynb" \
  Report/statistical_validation_wilson_newcombe_observed_shares.ipynb
python3 -c 'import ast; from pathlib import Path; [ast.parse(p.read_text(encoding="utf-8"), filename=str(p)) for p in Path("scripts").glob("*.py")]'

echo "[4/8] Checking JavaScript syntax"
while IFS= read -r -d '' file; do
  node --check "$file"
done < <(rg --files -0 "Code D3.js" -g '*.js')

echo "[5/8] Starting or reusing the local project server"
if ! curl --fail --silent "$BASE_URL/Code%20D3.js/Dashboard/dashboard.html" >/dev/null; then
  python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT" >"$SERVER_LOG" 2>&1 &
  SERVER_PID=$!
  for attempt in $(seq 1 40); do
    if curl --fail --silent "$BASE_URL/Code%20D3.js/Dashboard/dashboard.html" >/dev/null; then
      break
    fi
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      cat "$SERVER_LOG"
      exit 1
    fi
    sleep 0.25
  done
  if ! curl --fail --silent "$BASE_URL/Code%20D3.js/Dashboard/dashboard.html" >/dev/null; then
    cat "$SERVER_LOG"
    echo "Local server did not become ready at $BASE_URL" >&2
    exit 1
  fi
fi

echo "[6/8] Smoke-testing pages and data route"
bash scripts/smoke-test.sh "$BASE_URL"
python3 scripts/browser_smoke.py --base-url "$BASE_URL"

echo "[7/8] Running responsive, accessibility-table, and interaction QA"
python3 scripts/browser_visual_qa.py \
  --base-url "$BASE_URL" \
  --screenshot-dir /tmp/heart-disease-visual-qa

echo "[8/8] Research checks completed successfully"
