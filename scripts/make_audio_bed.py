#!/usr/bin/env python3
"""Make a small, original music bed for a demo reel.

No samples, no downloads: everything is synthesised with numpy, then limited
and written as 48 kHz stereo WAV. This is the same shape as the reference
project's generator (a bed that ducks under a voice-over), minus the voice.

    python scripts/make_audio_bed.py --seconds 6 --out public/bed.wav

Technique notes (see references/audio.md):
  * chords change on the scene boundaries, never under a cut
  * a pluck arpeggio carries the rhythm, a pad carries the warmth
  * peak-limited to -2.5 dBFS, then the render targets -16 LUFS integrated
"""

from __future__ import annotations

import argparse
import math
import wave

import numpy as np

SR = 48000


def note(n: float) -> float:
    """MIDI note -> Hz."""
    return 440.0 * 2 ** ((n - 69) / 12)


def env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    d = np.exp(-t / max(decay, 1e-4))
    return a * d


def pluck(freq: float, seconds: float, bright: float = 0.5) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    wave_ = np.sin(2 * math.pi * freq * t)
    wave_ += bright * 0.5 * np.sin(2 * math.pi * freq * 2 * t) * np.exp(-t / 0.25)
    wave_ += bright * 0.25 * np.sin(2 * math.pi * freq * 3 * t) * np.exp(-t / 0.15)
    return wave_ * env(n, 0.004, 0.42)


def pad(freq: float, seconds: float) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    wave_ = np.sin(2 * math.pi * freq * t) + 0.5 * np.sin(2 * math.pi * freq * 1.005 * t)
    wave_ += 0.25 * np.sin(2 * math.pi * freq * 0.5 * t)
    a = np.clip(t / 0.6, 0, 1) * np.clip((seconds - t) / 0.8, 0, 1)
    return wave_ * a


def build(seconds: float, bpm: float) -> np.ndarray:
    total = int(seconds * SR)
    mix = np.zeros(total, dtype=np.float64)

    # three chords, one per beat of the demo (Dm - Bb - F)
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57]]
    span = total / len(chords)

    for i, chord in enumerate(chords):
        start = int(i * span)
        for j, midi in enumerate(chord):
            p = pad(note(midi), span / SR + 0.4)
            seg = mix[start:start + len(p)]
            seg += 0.10 / (j + 1) * p[: len(seg)]

    # pluck arpeggio on the beat grid
    beat = 60.0 / bpm
    steps = int(seconds / (beat / 2))
    for s in range(steps):
        midi = [62, 65, 69, 74][s % 4] + (0 if s % 4 < 2 else -2)
        p = pluck(note(midi), 1.1, bright=0.35)
        start = int(s * beat / 2 * SR)
        seg = mix[start:start + len(p)]
        seg += 0.13 * p[: len(seg)]

    # a soft kick on every beat
    for b in range(int(seconds / beat)):
        n = int(0.18 * SR)
        t = np.arange(n) / SR
        kick = np.sin(2 * math.pi * (90 * np.exp(-t * 22) + 45) * t) * np.exp(-t / 0.07)
        start = int(b * beat * SR)
        mix[start:start + n] += 0.22 * kick

    # gentle fades, then a hard peak limit
    t = np.arange(total) / SR
    mix *= np.clip(t / 0.15, 0, 1) * np.clip((seconds - t) / 0.5, 0, 1)
    peak = float(np.max(np.abs(mix))) or 1.0
    mix = mix / peak * 10 ** (-2.5 / 20)

    # a touch of width: the same signal, decorrelated by a few samples
    left = mix
    right = np.roll(mix, 140) * 0.92
    return np.stack([left, right], axis=1)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seconds", type=float, default=6.0)
    ap.add_argument("--bpm", type=float, default=92.0)
    ap.add_argument("--out", default="public/bed.wav")
    args = ap.parse_args()

    stereo = build(args.seconds, args.bpm)
    pcm = np.clip(stereo, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(args.out, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm.tobytes())
    peak_db = 20 * math.log10(max(float(np.max(np.abs(stereo))), 1e-9))
    print(f"wrote {args.out}: {args.seconds:.2f}s {SR} Hz stereo, peak {peak_db:.1f} dBFS")


if __name__ == "__main__":
    main()
