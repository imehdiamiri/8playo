#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Keep setup independent of production configuration and browser downloads.
export PUPPETEER_SKIP_DOWNLOAD=true
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major !== 22 || minor < 13) { console.error("Use Node 22.13+ in the 22.x series (CI uses 22.22.0)"); process.exit(1); }'
for package_dir in expo functions website; do
  (cd "$package_dir" && npm ci --include=dev --prefer-offline --no-audit --no-fund)
done
