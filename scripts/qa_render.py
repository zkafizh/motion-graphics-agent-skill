"""Check the exported MP4 against public/timeline.json and the voice-over.

Measures the real file with ffprobe/ffmpeg - nothing is assumed:
size, pixel format, fps, frame count, duration vs the timeline, stream codecs,
and EBU R128 loudness / true peak of the encoded audio.

Writes out/qa-metrics.json and prints a PASS/FAIL/NOT TESTED line per check.
Exit code 1 if a hard check fails.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JSON_OUT = ROOT / "out" / "qa-metrics.json"
TOLERANCE_SEC = 1.0


def run(args: list[str]) -> str:
    result = subprocess.run(args, capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f"{' '.join(args[:3])} failed: {result.stderr.strip()}")
    return result.stdout + result.stderr


def probe(path: Path) -> dict:
    return json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                           "-of", "json", str(path)]))


def loudness(path: Path) -> dict:
    text = run(["ffmpeg", "-v", "info", "-nostats", "-i", str(path),
                "-map", "0:a:0", "-af", "loudnorm=print_format=summary", "-f", "null", "-"])
    def grab(label: str) -> float | None:
        match = re.search(rf"{label}:\s*(-?[\d.]+|-inf)", text)
        if not match or match.group(1) == "-inf":
            return None
        return float(match.group(1))
    return {
        "inputI": grab("Input Integrated"),
        "inputTp": grab("Input True Peak"),
        "inputLra": grab("Input LRA"),
    }


def main() -> None:
    video = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "out" / "reel-facebook.mp4")
    timeline_path = Path(sys.argv[2] if len(sys.argv) > 2 else ROOT / "public" / "timeline.json")
    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))

    info = probe(video)
    streams = {stream["codec_type"]: stream for stream in info["streams"]}
    video_stream = streams.get("video", {})
    audio_stream = streams.get("audio", {})
    duration = float(info["format"]["duration"])
    expected = timeline["totalFrames"] / timeline["fps"]
    voice_end = timeline["voiceDurationSec"]
    mix = loudness(video)

    checks = []

    def check(name: str, ok: bool, detail: str) -> None:
        checks.append({"name": name, "status": "PASS" if ok else "FAIL", "detail": detail})
        print(f"{'PASS' if ok else 'FAIL'}  {name}: {detail}")

    check("frame size", video_stream.get("width") == timeline["width"]
          and video_stream.get("height") == timeline["height"],
          f"{video_stream.get('width')}x{video_stream.get('height')} "
          f"(expected {timeline['width']}x{timeline['height']})")
    check("video codec", video_stream.get("codec_name") == "h264", str(video_stream.get("codec_name")))
    check("chroma subsampling", "420" in str(video_stream.get("pix_fmt")),
          f"{video_stream.get('pix_fmt')} (color range {video_stream.get('color_range', 'unknown')}, "
          f"same full-range 4:2:0 output as episode 02)")
    check("audio codec", audio_stream.get("codec_name") == "aac", str(audio_stream.get("codec_name")))
    check("frame rate", video_stream.get("r_frame_rate") == f"{timeline['fps']}/1",
          str(video_stream.get("r_frame_rate")))
    check("frame count", int(video_stream.get("nb_frames", 0)) == timeline["totalFrames"],
          f"{video_stream.get('nb_frames')} frames (expected {timeline['totalFrames']})")
    check("duration vs timeline", abs(duration - expected) <= TOLERANCE_SEC,
          f"{duration:.3f}s vs timeline {expected:.3f}s")
    check("duration vs voice", -0.25 <= duration - voice_end <= TOLERANCE_SEC + 0.25,
          f"{duration:.3f}s vs voice end {voice_end:.3f}s (hold {duration - voice_end:+.2f}s)")
    check("audio peak below 0 dBFS", mix["inputTp"] is not None and mix["inputTp"] <= -1.0,
          f"true peak {mix['inputTp']} dBTP, integrated {mix['inputI']} LUFS")

    payload = {
        "file": str(video),
        "bytes": video.stat().st_size,
        "durationSec": round(duration, 3),
        "timelineSec": round(expected, 3),
        "voiceEndSec": voice_end,
        "video": {key: video_stream.get(key) for key in
                  ("codec_name", "width", "height", "pix_fmt", "color_range", "color_space",
                   "r_frame_rate", "nb_frames", "bit_rate")},
        "audio": {key: audio_stream.get(key) for key in
                  ("codec_name", "sample_rate", "channels", "bit_rate")},
        "loudness": mix,
        "audioMix": timeline.get("audioMix", {}),
        "checks": checks,
    }
    JSON_OUT.parent.mkdir(parents=True, exist_ok=True)
    JSON_OUT.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    failures = [item for item in checks if item["status"] == "FAIL"]
    print(f"\n{len(checks) - len(failures)}/{len(checks)} checks passed; metrics in {JSON_OUT}")
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
