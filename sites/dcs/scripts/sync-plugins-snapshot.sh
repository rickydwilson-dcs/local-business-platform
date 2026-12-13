#!/usr/bin/env bash
# Refresh the plugin showcase snapshot and images from a built dcs-wp-plugins
# checkout (run `node tools/release/build.mjs` there first).
# Usage: scripts/sync-plugins-snapshot.sh [path-to-dcs-wp-plugins]
set -euo pipefail
src="${1:-$HOME/Sites/dcs-wp-plugins}/dist/site"
dest="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$src/plugins.json" ] || { echo "no $src/plugins.json - build the plugins repo first" >&2; exit 1; }
mkdir -p "$dest/content/plugins"
cp "$src/plugins.json" "$dest/content/plugins/plugins.json"
for dir in "$src"/*/; do
  slug="$(basename "$dir")"
  mkdir -p "$dest/public/plugins/$slug"
  cp "$dir"icon-128x128.png "$dir"icon-256x256.png "$dir"banner-772x250.png "$dir"banner-1544x500.png "$dest/public/plugins/$slug/"
done
echo "synced $(ls -d "$src"/*/ | wc -l | tr -d ' ') plugins"
