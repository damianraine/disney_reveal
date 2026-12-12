#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/firetv/app/src/main/assets"
# Remove prior bundled web files only
rm -f "$DEST/index.html"
rm -rf "$DEST/js" "$DEST/css" "$DEST/assets"
mkdir -p "$DEST"
cp -a "$ROOT/app-www/." "$DEST/"
echo "Synced vanilla app into APK assets/ for https://appassets.androidplatform.net/assets/www/"