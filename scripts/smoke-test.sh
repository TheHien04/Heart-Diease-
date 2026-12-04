#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://127.0.0.1:5500}"

paths=(
  "/Code%20D3.js/Dashboard/dashboard.html"
  "/Code%20D3.js/Domain%201/index.html"
  "/Code%20D3.js/Domain%202/index.html"
  "/Code%20D3.js/Domain%203/index.html"
  "/Code%20D3.js/Domain%204/index.html"
  "/Code%20D3.js/Domain%205/index.html"
  "/Code%20D3.js/Domain%206/index.html"
  "/Code%20D3.js/Domain%207/index.html"
  "/Code%20D3.js/Domain%208/index.html"
  "/Code%20D3.js/Anatomy/index.html"
  "/Code%20D3.js/Anatomy/case-studio.html"
  "/Code%20D3.js/Anatomy/cardiac-cycle.html"
  "/Code%20D3.js/Anatomy/flow-4d.html"
  "/Code%20D3.js/Health%20Guide/index.html"
  "/Code%20D3.js/Methods/index.html"
  "/Dataset%20%26%20Preprocessing/project_heart_disease.csv"
  "/Code%20D3.js/Preprocessing_project_heart_disease.csv"
)

echo "Running smoke checks against: $BASE_URL"

for p in "${paths[@]}"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$p")
  if [[ "$code" != "200" ]]; then
    echo "FAIL $code -> $p"
    exit 1
  fi
  echo "OK   $code -> $p"
done

echo "Smoke test passed."
