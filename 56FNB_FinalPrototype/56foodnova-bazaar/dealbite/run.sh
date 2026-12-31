#!/bin/sh
# DealBite launcher for Mac/Linux.
# Opens index.html in your default browser. No install, no build step.

cd "$(dirname "$0")"

if command -v open >/dev/null 2>&1; then
  open "index.html"          # macOS
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "index.html"      # Linux
else
  echo "Please open index.html manually in your browser."
fi
