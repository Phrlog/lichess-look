#!/usr/bin/env bash
# Downloads lichess assets (cburnett pieces, brown board, "standard" sounds) from the lila repo.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="lichess-org/lila"
RAW="https://raw.githubusercontent.com/$REPO/master"
LFS="https://media.githubusercontent.com/media/$REPO/master"   # binary files are stored in git LFS
get() { # $1 = repo path, $2 = output
  curl -fsSL "$LFS/$1" -o "$2" 2>/dev/null || curl -fsSL "$RAW/$1" -o "$2"
  if head -c 40 "$2" | grep -q "git-lfs"; then echo "LFS pointer instead of file: $1" >&2; exit 1; fi
}
mkdir -p assets/pieces assets/sounds assets/board
for p in wP wN wB wR wQ wK bP bN bB bR bQ bK; do get "public/piece/cburnett/$p.svg" "assets/pieces/$p.svg"; done
get public/images/board/brown.png assets/board/brown.png
# In lila, Check/Victory/Defeat/Draw are symlinks to Silence/GenericNotify, so we only take the real files.
for s in Move Capture GenericNotify LowTime; do
  get "public/sound/standard/$s.mp3" "assets/sounds/$s.mp3"
done
get public/sound/Silence.mp3 assets/sounds/Silence.mp3
# Optional check sounds from other lichess sets (standard has none); see scripts/build-rules.py --check
get public/sound/robot/Check.mp3 assets/sounds/Check-robot.mp3
get public/sound/sfx/Check.mp3 assets/sounds/Check-sfx.mp3
curl -fsSL "$RAW/COPYING.md" -o assets/COPYING-lichess.md
echo "assets downloaded"
