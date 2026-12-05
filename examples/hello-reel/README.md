# hello-reel — a 6-second demo

Three beats, one world, no voice-over. Built only from the components in this repository, with its own
palette (teal/amber) to prove the theme split.

**Verified output:** `../../assets/demo/hello-reel.mp4` — 1080×1920, 30 fps, 180 frames, H.264 + AAC
48 kHz stereo, −16.2 LUFS, true peak −4.6 dBFS, fast-start.

## Run it

```bash
npm install
python ../../scripts/make_audio_bed.py --seconds 6 --out public/bed.wav
npm run typecheck
npm run render          # out/hello-reel.mp4
npm run still           # out/still.png
```

Remotion downloads its headless Chromium on the first render (`npx remotion browser ensure`).

## What each file teaches

| file | lesson |
| --- | --- |
| `src/theme.ts` | the only file you must replace: palette, layout bands, two faces |
| `src/timeline.ts` | the timing contract — scenes, cues, word times, beats |
| `src/reel.tsx` | the layer stack: art → shutter → top bar → captions, audio at the root |
| `src/scenes.tsx` | full-bleed wash, parallax ridge, a character, mask-reveal type |
| `src/{motion,prims,chrome,world}.tsx` | the reusable engine components, unmodified except for `chrome.tsx`'s `brand` prop |

## What it does not prove

- It is not a voice-over production: the cues are hand-timed, not generated from speech.
- It has no rain/lighting rig, no multi-scene camera continuity.
- The bed is synthesised, not composed.

For a full production, read `references/` and start from your own narration.
