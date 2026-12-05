# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). This project uses SemVer.

## [0.1.0] — 2026-12-05

First public-ready cut, extracted from a delivered 52-second reel (four revisions, one approved cut).

### Added
- `SKILL.md` — a ~120-line agent entry point with ten laws, a workflow table and a reference map.
- `references/` — thirteen topic files: art direction, illustration, character animation, typography,
  storytelling, voice-over sync, captions, audio, transitions, performance, QA, anti-slop, and a
  22-row mistakes catalogue.
- `engines/remotion/` — working components lifted from the approved project: `motion.ts`, `prims.tsx`,
  `chrome.tsx` (camera + karaoke captions + top bar), `world.tsx` (seamless ridges, ground, foreground,
  articulated hiker), `theme.ts`.
- `reusable-components/svg/world-math.ts` — engine-neutral `rnd`, `ridge`, `groundAt`.
- `scripts/check_composition.py` — per-frame band coverage + text bounding box (now creates `out/`).
- `scripts/qa_render.py` — streams, loudness, silence and duration gate.
- `scripts/make_audio_bed.py` — dependency-light music-bed synthesiser (numpy only).
- `examples/hello-reel/` — a complete, runnable 6-second demo: three beats, one world, no voice-over.
- `assets/` — before/after stills, demo stills and the rendered demo with a synthesised bed.

### Verified in this release
- The demo renders end to end from this repository's components: 180 frames, 1080×1920, 30 fps,
  H.264 + AAC 48 kHz, −16.2 LUFS, true peak −4.6 dBFS, fast-start.
- `check_composition.py` passes on three demo frames (0 empty bottom bands).
- `qa_render.py` and the coverage gate run on the encoded files, not on stills.

### Known limitations
- fframes support is a design note only (`engines/fframes/README.md`); there is no implementation.
- The coverage gate is a heuristic: a deliberately dark but composed frame can fail it. Look at the frame.
- Only Windows 11 + Node 26 + Remotion 4.0.548 + FFmpeg 9.1 + Python 3.12 were exercised.
