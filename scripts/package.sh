#!/usr/bin/env bash
# Builds dist/lichess-look-<version>.zip for the Chrome Web Store (only runtime files + licenses).
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d assets/sounds ] || { echo "assets/ missing: run scripts/fetch-assets.sh first" >&2; exit 1; }

VERSION=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
OUT="dist/lichess-look-$VERSION.zip"

FILES=(
  manifest.json
  background.js
  css
  popup.html popup.css popup.js
  _locales
  rules
  assets/board assets/pieces assets/sounds
  assets/icons/icon-16.png assets/icons/icon-32.png assets/icons/icon-48.png assets/icons/icon-128.png
  LICENSE
  assets/COPYING-lichess.md
)

mkdir -p dist
rm -f "$OUT"
zip -rqX "$OUT" "${FILES[@]}" -x '*.DS_Store'
echo "built $OUT ($(du -h "$OUT" | cut -f1))"
