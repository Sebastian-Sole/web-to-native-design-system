#!/bin/sh
# Pre-commit hook: regenerate mobile theme if globals.css changed
# Install: ln -sf ../../scripts/pre-commit-theme.sh .git/hooks/pre-commit

GLOBALS="packages/ui/src/styles/globals.css"
CONFIG="apps/app/theme.config.json"

if git diff --cached --name-only | grep -qE "^($GLOBALS|$CONFIG)$"; then
  echo "globals.css or theme.config.json changed — regenerating mobile theme..."
  node scripts/generate-theme.mjs || exit 1
  git add apps/app/src/generated/ apps/app/src/global.css
  echo "Staged regenerated theme files."
fi
