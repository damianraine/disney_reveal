#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/firetv/app/src/main/assets"
RAW_DIR="$ROOT/firetv/app/src/main/res/raw"
REVEAL_SRC="$ROOT/app-www/assets/reveal.mp4"
# Remove prior bundled web files only
rm -f "$DEST/index.html"
rm -rf "$DEST/js" "$DEST/css" "$DEST/assets"
mkdir -p "$DEST" "$RAW_DIR"
test -f "$REVEAL_SRC"
cp "$REVEAL_SRC" "$RAW_DIR/reveal.mp4"
cp -a "$ROOT/app-www/." "$DEST/"
rm -f "$DEST/assets/reveal.mp4" "$DEST/assets/test-reveal.mp4"
echo "Synced vanilla web (no reveal mp4 in assets) and res/raw/reveal.mp4"