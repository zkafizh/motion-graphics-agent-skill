"""Measure full-canvas coverage and safe-zone compliance on rendered frames.

Used when a visual check must be backed by numbers: for each frame it reports how
much of every horizontal band carries content, whether the lower third is composed,
and where the brightest (text) pixels sit vertically.
"""
from __future__ import annotations
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

BANDS = [(0, 250), (250, 500), (500, 750), (750, 1000), (1000, 1250),
         (1250, 1400), (1400, 1600), (1600, 1750), (1750, 1920)]

def report(path: Path) -> dict:
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    # bands are authored against a 1920-tall frame; scale for scaled previews
    h = im.shape[0]
    k = h / 1920.0
    lum = im @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    # "content" = anything meaningfully above the near-black paper
    content = lum > 42
    bands = []
    for y0, y1 in BANDS:
        a, b = int(y0 * k), int(y1 * k)
        bands.append(round(float(content[a:b].mean()), 3))
    # text = the brightest 0.4% of the frame
    thresh = np.percentile(lum, 99.6)
    ys, xs = np.where(lum >= thresh)
    return {
        "file": path.name,
        "bands": bands,
        "coverage": round(float(content.mean()), 3),
        "textTop": int(ys.min() / k) if len(ys) else None,
        "textBottom": int(ys.max() / k) if len(ys) else None,
        "textLeft": int(xs.min()) if len(xs) else None,
        "textRight": int(xs.max()) if len(xs) else None,
        "bottomBandInk": bands[-1],
        "meanLum": round(float(lum.mean()), 1),
    }

def main() -> None:
    paths = [Path(p) for p in sys.argv[1:]]
    rows = [report(p) for p in paths]
    for r in rows:
        print(f"{r['file']:>22} cov={r['coverage']:.2f} bands={r['bands']} "
              f"bottom={r['bottomBandInk']:.2f} textY={r['textTop']}-{r['textBottom']}")
    Path("out").mkdir(exist_ok=True)
    json.dump(rows, open("out/composition.json", "w"), indent=1)
    bad = [r["file"] for r in rows if r["bottomBandInk"] < 0.02]
    print(f"\n{len(rows)} frames; {len(bad)} with an empty bottom band")
    if bad:
        print("EMPTY BOTTOM:", ", ".join(bad))

if __name__ == "__main__":
    main()
