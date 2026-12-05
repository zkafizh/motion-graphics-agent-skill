# Rendering optimisation

Three-line summary: every value is a pure function of the frame; avoid large SVG filters; render stills
while art-directing and one full pass at delivery.

## Determinism

- No `Math.random`, `Date.now`, cached state or module-level counters.
- Use `rnd(i, salt)` for scatter — same frame, same pixels, every concurrent worker.

## Paint cost

- Large `feGaussianBlur` areas are the main cause of slow renders. Use gradients instead.
- Prefer one big transform (the camera wrapper) over per-element CSS filters.
- Avoid `mix-blend-mode` on full-frame layers.
- Keep the SVG tree shallow: hundreds of tiny nodes cost more than a handful of paths.

## Render strategy

| stage | command | cost |
| --- | --- | --- |
| art direction | `remotion still --frame=N` | seconds |
| direction review | `remotion render --scale=0.5` | ~quarter |
| delivery | `remotion render --crf=17..18 --concurrency=3..4` | full |
| fast-start | `ffmpeg -c copy -movflags +faststart` | seconds |

Render 6–10 stills per scene before committing to a full pass. A full pass should be the *last* step,
not the way you discover a layout bug.

## Encode settings that shipped

```
h264 · crf 17–18 · yuv420p · 30 fps · aac 48 kHz stereo 160–192 kbps · +faststart
```

## Asset weight

- Keep fonts bundled and subset if your engine allows it.
- Prefer vector; a 1080p illustration as SVG is a few KB.
- Do not ship the master WAV in the repo if it contains licensed audio (see `LICENSE`).

## Check it

`time npx remotion render …` on your own machine and record it next to the settings. Publish the
settings, not a benchmark.
