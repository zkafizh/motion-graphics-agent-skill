# fframes adapter — planned, not implemented

**Status: design note. There is no fframes code in this repository, and the reference project was not
migrated.** This file exists so a future project can start on fframes without re-deriving the system.

## What travels unchanged

| artefact | why |
| --- | --- |
| `timeline.json` | pure data: fps, size, scene ranges, cues, beats |
| the mastered audio stem | any engine can mux it |
| `motion.ts` formulas | plain maths over a frame index |
| `ridge()`, `groundAt()`, `rnd()` | pure functions (`reusable-components/svg/world-math.ts`) |
| `scripts/*.py` | they read an MP4/PNG, not the engine |
| every rule in `references/` | engine-independent by construction |

## What must be re-implemented

| Remotion | fframes |
| --- | --- |
| `<Composition>` / `<Sequence>` | project + scene frame ranges |
| `useCurrentFrame()` | frame index passed into the draw call |
| `<AbsoluteFill>` layer stack | z-ordered scene layers |
| CSS transform camera | camera/viewport transform in the scene graph |
| inline SVG/JSX | SVG scene markup (gradients, clip paths, text) |
| `spring()` | a damped spring helper with the same config |
| `<Audio>` + `staticFile()` | audio muxed by the encoder step |
| `delayRender` + font loading | font registration before frame 0 |
| `remotion still` | single-frame render (keep it fast — the art loop depends on it) |

## Spike plan

1. **Audit (½ day).** Render 3 frames of an existing film; record frame time, encode time, memory.
2. **Math port (1 day).** Port `rnd`/`ridge`/`groundAt`/`ramp`; compare 30 sampled values against the
   Remotion build. If they match, the look is reproducible.
3. **One scene (2–3 days).** Port one full-canvas landscape, not the simplest scene. Pass criteria:
   still indistinguishable at 1080 wide, 110-frame pan with no seam, render within 1.5× the audit budget.
4. **Contract reuse (1 day).** Point the spike at the real `timeline.json`; captions and beats must land
   on the same frames.
5. **Decide.** Only then consider porting more. Otherwise this stays a lab branch.

## Risks to verify in the spike

- **Audio gain** differs per engine — measure 1 s windows against the source.
- **Font loading** has no `delayRender` equivalent; frame 0 can render fallback glyphs.
- **SVG filter cost** — do not reintroduce large blurs.
- **Determinism** — no `Math.random`, no cached state.
- **Text metrics** — a different rasteriser reflows captions; re-check the safe band.

## Constraints

- Never edit the reference project to "make the port easier".
- Keep `vo_clock` + timeline generation as the only source of timing.
- Keep the QA gates regardless of engine.
