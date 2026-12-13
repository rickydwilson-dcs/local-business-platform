#!/usr/bin/env bash
# Refresh the plugin showcase snapshot and images from a built dcs-wp-plugins
# checkout (run `node tools/release/build.mjs` there first). Only the public
# showcase manifest, the two images each page uses and any listed screenshots are copied: no zips,
# readme text or changelogs ever come across.
# Usage: scripts/sync-plugins-snapshot.sh [path-to-dcs-wp-plugins]
set -euo pipefail
src="${1:-$HOME/Sites/dcs-wp-plugins}/dist/site"
dest="$(cd "$(dirname "$0")/.." && pwd)"
prod="https://plugins.digitalconsultingservices.co.uk"
[ -f "$src/plugins.json" ] || { echo "no $src/plugins.json - build the plugins repo first" >&2; exit 1; }
mkdir -p "$dest/content/plugins"
# A local build bakes its own host into the image URLs; the snapshot carries
# the production host.
host="$(node -e "console.log(JSON.parse(require('fs').readFileSync('$src/plugins.json','utf8')).host||'')")"
if [ -n "$host" ]; then
  sed "s#$host#$prod#g" "$src/plugins.json" > "$dest/content/plugins/plugins.json"
else
  cp "$src/plugins.json" "$dest/content/plugins/plugins.json"
fi
for dir in "$src"/*/; do
  slug="$(basename "$dir")"
  mkdir -p "$dest/public/plugins/$slug"
  cp "$dir"icon-256x256.png "$dir"banner-1544x500.png "$dest/public/plugins/$slug/"
  # Showcase screenshots named in the manifest (general plugins only).
  for f in $(node -e "const p=JSON.parse(require('fs').readFileSync('$src/plugins.json','utf8')).plugins.find(x=>x.slug==='$slug');for(const s of (p&&p.screens)||[])console.log(s.file)"); do
    cp "$dir$f" "$dest/public/plugins/$slug/"
  done
done
echo "synced $(ls -d "$src"/*/ | wc -l | tr -d ' ') plugins"
