#!/usr/bin/env bash
# Formats the source file the agent just edited, with the Prettier version pinned in the lockfile.
# Never blocks the edit: every path ends in exit 0.
set -u

INPUT="$(cat 2>/dev/null || true)"

if command -v jq >/dev/null 2>&1; then
    FILE="$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty' 2>/dev/null)"
elif command -v node >/dev/null 2>&1; then
    FILE="$(printf '%s' "$INPUT" | node -e 'try{console.log(JSON.parse(require("fs").readFileSync(0)).tool_input.file_path||"")}catch{}' 2>/dev/null)"
else
    exit 0
fi

[ -n "${FILE:-}" ] && [ -f "$FILE" ] || exit 0
ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$ROOT" 2>/dev/null || exit 0

case "$FILE" in
    "$ROOT"/src/*.ts | "$ROOT"/src/*.tsx | "$ROOT"/src/*.css)
        [ -x node_modules/.bin/prettier ] && node_modules/.bin/prettier --write "$FILE" >/dev/null 2>&1
        ;;
esac

exit 0
