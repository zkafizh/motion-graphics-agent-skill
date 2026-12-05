---
name: motion-graphics-reels
description: Build or repair full-canvas vertical motion graphics (Reels/Shorts/explainers) — illustrated worlds, character animation, kinetic type, voice-over-locked captions, mixed audio, automated QA. Use when a video must stop looking like animated slides, when a reel needs a walking character or parallax, or when reviewing/QA-ing such a render.
version: 0.1.0
---

# Motion graphics reels — agent entry point

This file is the map. Load **one** reference file per task, not the whole set.

## The thesis

> The frame is a **place**, not a slide. The camera moves through it. Text is painted onto the place.
> The safe zone protects text, never art.

## Ten laws (violating any of these is the bug)

1. **Full canvas.** Art runs to every edge; only essential text respects the interface band.
2. **Three planes minimum.** Sky, far, mid, subject, foreground. Fewer reads flat.
3. **Value ladder before colour.** Foreground darkest → moon/key light brightest. Check greyscale first.
4. **Silhouette first.** Fill the subject black; if you cannot name the pose in one second, redraw.
5. **Subject ≥ 25 % of frame height** on beats that matter.
6. **One idea per beat.** One dominant shape, one dominant word.
7. **Continuity beats novelty.** One motif (window, moon, ridge) quoted across the film.
8. **Motion: anticipation → action → settle.** No default bounce; no static frame > 2 s.
9. **Phase is distance, not time.** `phase = travelledPx / STRIDE`, STRIDE measured from the rig.
10. **The voice is the clock.** Cuts land on spoken syllables; beats are word times.

## Workflow

| step | do | read |
| --- | --- | --- |
| 1 | get the VO; transcribe; anchor scenes on phrases | `references/voiceover-sync.md` |
| 2 | fix palette + two typefaces in `theme.ts` | `references/typography.md` |
| 3 | choose one shared motif | `references/storytelling.md` |
| 4 | build the canvas + camera + caption chrome | `references/art-direction.md`, `engines/remotion/` |
| 5 | build **one** scene to quality, inspect as a still | `references/illustration.md` |
| 6 | build the rest; characters per `references/character-animation.md` | — |
| 7 | mix audio to −16 LUFS / ≤ −1 dBTP | `references/audio.md` |
| 8 | gate: coverage + streams + loudness + black frames | `references/qa.md`, `scripts/` |
| 9 | state what you did **not** verify | `references/qa.md` §honesty |

## Hard gates before delivery

```bash
python scripts/check_composition.py out/qa/*.jpg   # 0 frames with an empty bottom band
python scripts/qa_render.py out/final.mp4          # both streams, −16 LUFS, no black frames, fast-start
```

A frame that fails the bottom-band gate is either a composition bug **or** a dark-but-composed frame —
look at it. Never ship on numbers alone; inspect 8–12 frames decoded from the encoded file.

## Anti-AI-slop (the short list)

- No card floating in a margin; no empty bottom third.
- No evenly spaced decorations; scatter with deterministic noise.
- No emoji faces; a face needs hair mass, an ear, a nose, shoulders.
- No bounce on every element; no zoom-punch instead of a transition.
- No caption repeating the scene's own label.
- No fake statistics, no invented benchmarks, no "platform numbers".
- No claim that playback was watched unless it was.

## Reference map

| file | covers |
| --- | --- |
| `references/art-direction.md` | composition, parallax ratios, value ladder, camera |
| `references/illustration.md` | vector drawing law, ground planes, vegetation, voids |
| `references/character-animation.md` | rig, walk math, weight, jumps, pose fades |
| `references/typography.md` | display vs UI, mask reveals, safe band, collisions |
| `references/storytelling.md` | beats, motif continuity, emotional pacing |
| `references/voiceover-sync.md` | the timeline JSON contract, anchors, beats |
| `references/captions.md` | karaoke pill, sizing, positioning, measurement |
| `references/audio.md` | LUFS targets, ducking, muxing, gain-offset diagnosis |
| `references/transitions.md` | wipes vs continuity, camera grammar |
| `references/performance.md` | determinism, filters, concurrency, encode/fast-start |
| `references/qa.md` | the gates, the scripts, the honesty rule |
| `references/anti-slop.md` | the full tell-by-tell list |
| `references/lessons.md` | **22 real mistakes** from V1 → final, with fixes |
| `references/compatibility.md` | what was tested vs expected vs planned |

## Code map

| path | what |
| --- | --- |
| `engines/remotion/motion.ts` | pure frame helpers: `ramp`, `pop`, `windup`, `shake` |
| `engines/remotion/prims.tsx` | `Canvas` (full frame), `Kicker`, `Note`, `Slam`, `Rule`, `Check`, `Dots` |
| `engines/remotion/chrome.tsx` | `Stage` (camera), `CaptionTrack`, `TopBar`, `CutShutter` |
| `engines/remotion/world.tsx` | seamless ridges, ground, foreground, `Hiker` rig |
| `reusable-components/svg/` | engine-neutral world math (`ridge`, `groundAt`, `rnd`) |
| `scripts/` | QA gates + `make_audio_bed.py` |
| `examples/hello-reel/` | a complete 6-second project to copy |

## When to stop and ask

- The brief needs a face at < 300 px and expects expression — say so, pick a symbol instead.
- The voice-over must change timing — that invalidates every cue; re-derive the timeline.
- Someone asks for "more energy" — that is a beat problem, not an effects problem; fix the pacing first.
