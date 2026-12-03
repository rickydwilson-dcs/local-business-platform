#!/usr/bin/env python3
"""Build the portfolio gallery assets.

Reads content/portfolio/manifest.tsv (category<TAB>space-separated post codes) and
content/portfolio/originals/<code>.jpg, then writes web-sized copies and the item
list the page-portfolio.php template reads:

  theme/ttk/assets/img/portfolio/full/<code>.webp  long edge <= 1200px, WebP
  theme/ttk/assets/img/portfolio/thumb/<code>.webp width <= 480px, WebP
  theme/ttk/assets/img/portfolio/items.json

Needs ImageMagick (`magick`). Re-running is safe: files are overwritten.
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content/portfolio"
OUT = ROOT / "theme/ttk/assets/img/portfolio"

# Display order of filter buttons and their labels / alt-text nouns.
CATEGORIES = [
    ("vehicles", "Vehicle graphics", "Vehicle graphics"),
    ("large_format", "Large format", "Large format print"),
    ("stickers", "Stickers & vinyl", "Sticker and vinyl work"),
    ("print", "Print", "Printed stationery and flyers"),
    ("signage", "Signage", "Signage"),
    ("motorsport", "Motorsport", "Motorsport graphics"),
]


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout.strip()


def main():
    manifest = {}
    for line in (SRC / "manifest.tsv").read_text().splitlines()[1:]:
        if not line.strip():
            continue
        cat, codes = line.split("\t")
        manifest[cat] = codes.split()
    unknown = set(manifest) - {c[0] for c in CATEGORIES}
    if unknown:
        sys.exit(f"unknown categories in manifest: {unknown}")

    for sub in ("full", "thumb"):
        (OUT / sub).mkdir(parents=True, exist_ok=True)

    per_cat = {}
    for key, label, noun in CATEGORIES:
        items = []
        for n, code in enumerate(manifest.get(key, []), 1):
            src = SRC / "originals" / f"{code}.jpg"
            if not src.exists():
                sys.exit(f"missing original: {src}")
            full, thumb = OUT / "full" / f"{code}.webp", OUT / "thumb" / f"{code}.webp"
            run("magick", str(src), "-auto-orient", "-resize", "1200x1200>", "-strip",
                "-quality", "68", str(full))
            run("magick", str(src), "-auto-orient", "-resize", "480x>", "-strip",
                "-quality", "68", str(thumb))
            fw, fh = map(int, run("magick", "identify", "-format", "%w %h", str(full)).split())
            tw, th = map(int, run("magick", "identify", "-format", "%w %h", str(thumb)).split())
            items.append({
                "id": code, "cat": key,
                "alt": f"{noun} by the Graphic Kings, example {n}",
                "w": fw, "h": fh, "tw": tw, "th": th,
            })
        per_cat[key] = items

    # "All" view order: round-robin across categories so no one type clumps together.
    ordered, i = [], 0
    while any(i < len(v) for v in per_cat.values()):
        for key, _, _ in CATEGORIES:
            if i < len(per_cat[key]):
                ordered.append(per_cat[key][i])
        i += 1

    data = {
        "categories": [{"key": k, "label": l, "count": len(per_cat[k])} for k, l, _ in CATEGORIES],
        "items": ordered,
        "videos": [],
    }
    (OUT / "items.json").write_text(json.dumps(data, indent=1) + "\n")
    total = sum(f.stat().st_size for f in OUT.rglob("*.webp"))
    print(f"{len(ordered)} images, {total/1e6:.1f} MB written to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
