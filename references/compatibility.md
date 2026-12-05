# Compatibility

Only what was exercised while producing this repository is marked **tested**. Everything else is
**expected** — a reasonable inference, not a claim.

## Tested

| area | version | how it was tested |
| --- | --- | --- |
| Remotion | 4.0.548 | reference film (1582 frames) + `examples/hello-reel` (180 frames) |
| Node.js | 26.12.1 | both renders, `tsc --noEmit` |
| Windows | 11 | renders, ffmpeg, python QA |
| FFmpeg / ffprobe | 9.1 | probing, ebur128, blackdetect, contact sheets, faststart |
| Python | 3.12 | `check_composition.py`, `qa_render.py`, `make_audio_bed.py` |
| numpy | present (1.x/2.x) | audio synthesis, coverage maths |
| Pillow | present | coverage gate reads frames |
| Headless Chromium | Remotion-managed | `npx remotion browser ensure`, first render |

## Expected, not tested

- Node 18/20/22 (Remotion 4 supports them; nothing here uses newer APIs).
- macOS and Linux (all scripts are portable: `pathlib`, `ffmpeg`, no OS-specific calls in the QA tools;
  the demo was authored on Windows, so paths in examples use forward slashes).
- FFmpeg 6.1–8 (only 4.x-specific filters are used: `ebur128`, `blackdetect`, `hstack`, `xstack`).
- Python 3.10–3.11.

## Planned, not implemented

- **fframes** — `engines/fframes/README.md` is a port plan with a spike checklist. There is no code.
- CI recipe (GitHub Action) — roadmap.
- `init_project.py` — roadmap.

## How to extend this matrix

Run the thing, then add a row with the version and *how you tested it*. Do not add "supports X" without
a run. If a combination fails, add it under a **Known issues** heading with the error text.
