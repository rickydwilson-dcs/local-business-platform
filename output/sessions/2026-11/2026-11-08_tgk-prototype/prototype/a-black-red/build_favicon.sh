#!/bin/bash
# Build the favicon set from the crown artwork. Usage: build_favicon.sh [HEX_FILL] [OUT_PREFIX]
# Default is TGK red (#DD201B). A sister site passes its own colour: build_favicon.sh '#1F6FEB' tck
set -e
cd "$(dirname "$0")/../assets/img/brand"
FILL="${1:-#DD201B}"; P="${2:-tgk}"; SRC=favicon-src/crown-tgk-red.png; T=$(mktemp -d)
if [ "$FILL" = "#DD201B" ]; then cp $SRC $T/c.png; else magick $SRC -fuzz 22% -fill "$FILL" -opaque '#DD201B' $T/c.png; fi
sq(){ magick $T/c.png -background none -gravity center -extent "$(magick identify -format '%[fx:max(w,h)+40]x%[fx:max(w,h)+40]' $T/c.png)" PNG32:$T/sq.png; }
sq
for s in 16 32 48 192 512; do magick $T/sq.png -resize ${s}x${s} PNG32:$P-icon-$s.png; done
magick $T/sq.png -resize 140x140 -background '#160E0B' -gravity center -extent 180x180 -alpha off PNG24:$P-apple-touch-icon.png
rm -rf $T; ls $P-*
