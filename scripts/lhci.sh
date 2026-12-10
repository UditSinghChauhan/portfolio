#!/usr/bin/env bash
# Lighthouse CI against a warm production server.
# A cold first request once pushed "/" (always measured first) to a 2.3 s LCP in CI while every other
# run measured ~0.77 s, so every route is requested once before Lighthouse starts measuring.
set -euo pipefail
port=3300
base="http://localhost:${port}"
routes=(/ /work /work/marketlab /oss)

cleanup() {
  # The server runs in its own process group, so its next-server child stops with it.
  kill -- "-$server" 2>/dev/null || true
  # Under WSL, chrome-launcher builds a Windows-style profile path ("C:\...\lighthouse.XXXX"), which Linux
  # creates as a folder inside the project. Remove those (never present on Linux CI).
  find . -maxdepth 1 -type d -name 'C:*lighthouse.*' -exec rm -rf {} + 2>/dev/null || true
}

setsid pnpm start -p "$port" > /tmp/lhci-server.log 2>&1 &
server=$!
trap cleanup EXIT

for _ in $(seq 1 60); do curl -fsS -o /dev/null "$base/" && break; sleep 1; done
for r in "${routes[@]}"; do curl -fsS -o /dev/null "$base$r"; done

pnpm exec lhci autorun
