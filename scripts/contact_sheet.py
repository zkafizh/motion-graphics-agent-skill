"""Build two QA sheets from the exported MP4.

qa-contact-sheet.jpg  one middle frame per scene, in order
qa-transitions.jpg    frames around every cut: does anything collide or pop?

Reads scene ranges from public/timeline.json so the sheets always match the
rendered timeline.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CELL = 360
PAD = 10


def grab(video: Path, frame: int, fps: float, out: Path) -> Image.Image:
    """Frame-accurate grab: seek a little early, then decode to the exact timestamp.

    Plain `-ss` before `-i` lands on the seek point, which can be a keyframe later
    than requested; that silently shifts a QA sheet by half a second.
    """
    seconds = frame / fps
    start = max(0.0, seconds - 0.4)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.4f}", "-copyts", "-i", str(video),
         "-vf", f"select=gte(t\\,{seconds:.4f})",
         "-frames:v", "1", str(out)],
        check=True,
    )
    return Image.open(out).convert("RGB")


def tile(images: list[Image.Image], cols: int, out: Path) -> None:
    widths = [CELL for _ in images]
    heights = [int(image.height * CELL / image.width) for image in images]
    rows = (len(images) + cols - 1) // cols
    cell_h = max(heights)
    sheet = Image.new("RGB", (cols * CELL + PAD * (cols + 1), rows * cell_h + PAD * (rows + 1)),
                      (18, 14, 28))
    for index, image in enumerate(images):
        row, col = divmod(index, cols)
        thumb = image.resize((CELL, heights[index]), Image.LANCZOS)
        sheet.paste(thumb, (PAD + col * (CELL + PAD), PAD + row * (cell_h + PAD)))
    sheet.save(out, quality=90)
    print(f"{out}  {sheet.size[0]}x{sheet.size[1]}  {len(images)} frames")


def main() -> None:
    video = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "out" / "reel-facebook.mp4")
    timeline_path = Path(sys.argv[2] if len(sys.argv) > 2 else ROOT / "public" / "timeline.json")
    out_dir = Path(sys.argv[3] if len(sys.argv) > 3 else ROOT / "out")
    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    fps = timeline["fps"]
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp = out_dir / "_frame.png"

    scene_frames = [scene["startFrame"] + scene["frames"] // 2 for scene in timeline["scenes"]]
    tile([grab(video, frame, fps, tmp) for frame in scene_frames], 4, out_dir / "qa-contact-sheet.jpg")

    cut_frames = []
    for scene in timeline["scenes"][1:]:
        start = scene["startFrame"]
        cut_frames.extend([max(0, start - 6), max(0, start - 1), start + 4, start + 12])
    tile([grab(video, frame, fps, tmp) for frame in cut_frames],
         len(timeline["scenes"][1:]), out_dir / "qa-transitions.jpg")
    tmp.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
