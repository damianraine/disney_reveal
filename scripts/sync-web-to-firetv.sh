#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/web"
VITE_BASE_PATH="./" npm run build
rm -rf "$ROOT/firetv/app/src/main/assets/www"
mkdir -p "$ROOT/firetv/app/src/main/assets/www"
cp -a dist/. "$ROOT/firetv/app/src/main/assets/www/"
echo "Synced web build to firetv/app/src/main/assets/www"