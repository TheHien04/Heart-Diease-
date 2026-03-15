#!/usr/bin/env bash
set -euo pipefail

if [[ "$#" -lt 1 ]]; then
  echo "Usage: $0 <notebook.ipynb> [more_notebooks.ipynb ...]"
  exit 2
fi

fail=0
for nb in "$@"; do
  if [[ ! -f "$nb" ]]; then
    echo "FAIL: notebook not found -> $nb"
    fail=1
    continue
  fi

  # Disallow committed outputs and execution counts to keep diffs reviewable.
  if ! jq -e '
    .cells
    | all(
        if .cell_type == "code" then
          ((.execution_count == null) and ((.outputs // []) | length == 0))
        else
          true
        end
      )
  ' "$nb" >/dev/null; then
    echo "FAIL: notebook hygiene violation -> $nb"
    echo "  Expected all code cells to have execution_count=null and outputs=[]"
    fail=1
  else
    echo "PASS: notebook hygiene -> $nb"
  fi
done

exit "$fail"
