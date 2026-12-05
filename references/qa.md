# Automated visual and technical QA

Three-line summary: three gates — composition coverage, delivery specs, and a human look at frames
decoded from the encoded file. Numbers cannot tell you a face is covered.

## Gate 1 — composition coverage

```bash
python scripts/check_composition.py out/qa/*.jpg
# cov=0.24 bands=[0.04,0.40,0.36,0.35,0.06,0.03,0.11,0.00,0.76] bottom=0.76 textY=142-1460
```

Nine horizontal bands; a band is "content" when luminance > 42. Gate: **no frame with
`bottomBandInk < 0.02`**, coverage ≥ 0.18, `textTop/textBottom` inside the safe band.

> The gate is a heuristic. A deliberately dark but composed frame can fail it. Look at the frame before
> "fixing" the art.

## Gate 2 — delivery specs

```bash
python scripts/qa_render.py out/final.mp4
ffprobe -v error -show_entries format=duration -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=noprint_wrappers=1 out/final.mp4
ffmpeg -hide_banner -nostats -i out/final.mp4 -map 0:a -af ebur128=peak=true -f null -
ffmpeg -hide_banner -nostats -i out/final.mp4 -vf blackdetect=d=0.25:pix_th=0.06 -f null -
python -c "print(open('out/final.mp4','rb').read(200000).find(b'moov'))"   # < 100 = fast-start
```

Expected: both streams, H.264 + AAC 48 kHz, `moov` early, `I ≈ −16 LUFS`, `TP ≤ −1 dBTP`, no `black_start`.

## Gate 3 — eyes on frames

```bash
for t in 2.4 6.3 10.0 20.3 27.5 34.7 43.5 50.0; do
  ffmpeg -y -v error -ss $t -i out/final.mp4 -frames:v 1 out/qa/scene_$t.png
done
```

Build a contact sheet, then look at it. Check: silhouettes, caption/face collisions, mono-tone scenes,
text clipping, empty bands.

## The honesty rule

State what you verified and what you did not. "No player was available, so playback was not watched"
is a valid line. Claiming playback without watching is a defect.

## What cannot be automated here

- motion smoothness in real time;
- lip-sync (there is no mouth, but timing feel);
- platform crop on a real device;
- whether the joke lands.
