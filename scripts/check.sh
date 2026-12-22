#!/usr/bin/env bash
# Runs lint, format, typecheck and tests in parallel; prints the output of what failed.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

steps=(lint format:check typecheck test:run)
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT

pids=()
for step in "${steps[@]}"; do
    npm run -s "$step" >"$out/${step/:/-}.log" 2>&1 &
    pids+=($!)
done

failed=0
for i in "${!steps[@]}"; do
    if wait "${pids[$i]}"; then
        echo "ok    ${steps[$i]}"
    else
        failed=1
        echo "FAIL  ${steps[$i]}"
        tail -n 80 "$out/${steps[$i]/:/-}.log"
    fi
done
exit "$failed"
