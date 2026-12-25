#!/usr/bin/env bash
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

echo "Project state at session start:"

# Check 1: dependencies
if [ ! -d node_modules ]; then
  echo "- WARNING: dependencies are not installed. Run npm ci first."
else
  echo "- Dependencies: installed."
fi

# Check 2: dev server on port 3000
if lsof -ti :3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "- WARNING: a dev server is already running on port 3000. Do not start another one."
else
  echo "- Dev server: port 3000 is free."
fi

# Check 3: uncommitted files
changed=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
echo "- Uncommitted files: $changed. Do not discard or overwrite them."

exit 0