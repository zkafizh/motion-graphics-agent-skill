# motion-graphics-agent-skill

**A production-proven system for full-canvas vertical motion graphics — written for AI agents, readable by humans.**

Most "AI video" looks like animated slides: a card in the middle of the frame, dead margins, a progress bar.
This repository is the distilled opposite: the art direction, illustration rules, character mechanics,
timing contract and QA gates that took a real 52-second reel from *dashboard* to *illustrated film* —
plus working Remotion components and the scripts that gate the output.

It is **not a prompt pack**. Every rule here is backed by code that rendered a delivered video, and every
mistake in [`references/lessons.md`](references/lessons.md) was paid for during four full revisions of that film.

```
before (v3)                      after (final)
animated dashboard        →      full-canvas illustrated film
```

![before / after](assets/img/before-after.jpg)

*Left: the v3 build — a card floating in a 1130 px art band, everything below empty.
Right: the approved build at the same second — the same beat, composed to the bottom edge.*

---

## Demo

A 6-second original demo built **from this repo's components only** (different topic, different palette,
no voice-over), rendered and validated in this repository:

[`assets/demo/hello-reel.mp4`](assets/demo/hello-reel.mp4) — 1080×1920, 30 fps, with a synthesised bed

| | |
| --- | --- |
| ![title](assets/img/demo-30.jpg) | ![walk](assets/img/demo-95.jpg) |

| still | what it proves |
| --- | --- |
| [`assets/demo/hello-reel.mp4`](assets/demo/hello-reel.mp4) | the components install, typecheck, render and mux audio |
| [`examples/hello-reel/`](examples/hello-reel/) | a complete, runnable project you can copy |

---

## Key features

- **Full-canvas composition.** Art bleeds to every edge; only text respects the platform safe zone. The
  canvas, the camera and the draw order are [engine-level concepts](references/art-direction.md), not per-scene hacks.
- **Layered worlds and parallax.** A five-layer depth language with measured ratios, and a seamless ridge
  generator so a camera can pan for a minute without a seam.
- **Character animation that survives scrutiny.** Distance-driven walk phase (4 % foot slide instead of 27 %),
  weight cues, and an `amp` channel so poses never snap.
- **Kinetic typography.** One display idea per beat, mask reveals instead of fades, caption pills that are
  measured against faces rather than eyeballed.
- **Voice-over-first timing.** One generated `timeline.json` is the single clock: scene starts, word-time cues,
  beat frames. Nothing in the art layer hardcodes a duration.
- **Audio that ships.** `−16 LUFS / ≤ −1 dBTP`, bed ducked under the voice, verified with `ebur128` — plus a
  dependency-free music-bed synthesiser you can run today.
- **Automated QA.** Class-based coverage gate on the encoded frames, loudness/black-frame/fast-start checks,
  and contact sheets — all in [`scripts/`](scripts/).
- **Anti-AI-slop rules.** A short, enforceable list of the tells that make motion work look machine-made
  ([`references/anti-slop.md`](references/anti-slop.md)).

---

## Installation

### As an agent skill (Claude, Codex, DeepSeek Harness, …)

Copy or link the repository into your agent's skill directory, or paste [`SKILL.md`](SKILL.md) as the
entry point. `SKILL.md` is deliberately short (≈ 120 lines) and links out to `references/` so an agent
only pays context for the chapter it needs.

```bash
git clone https://github.com/<you>/motion-graphics-agent-skill
# DeepSeek Harness
cp -r motion-graphics-agent-skill ~/.dsh/skills/motion-graphics
# Claude Code
cp -r motion-graphics-agent-skill ~/.claude/skills/motion-graphics
```

### As a code library (Remotion)

The components in [`engines/remotion/`](engines/remotion/) are plain `.ts`/`.tsx` files with no build step:
copy the ones you need into your project's `src/`.

```bash
npx create-video@latest my-reel --template blank
# then copy engines/remotion/{motion.ts,prims.tsx,chrome.tsx,world.tsx,theme.ts} into src/
```

**Requirements:** Node 18+, FFmpeg 6+ on `PATH`, Python 3.10+ (for the QA and audio scripts; `numpy` +
`Pillow` for the coverage gate). Remotion downloads its own headless Chromium on first render.

---

## Quick start

1. **Read the contract.** [`references/voiceover-sync.md`](references/voiceover-sync.md) — the timeline JSON is the
   whole system's spine.
2. **Scaffold a project** from [`examples/hello-reel/`](examples/hello-reel/): it is a complete 3-scene, 6-second reel.
3. **Swap `src/theme.ts`** for your palette and your two typefaces. That file is the only place colour lives.
4. **Build one scene to quality**, inspect it as a still, and only then build the rest
   ([`references/art-direction.md`](references/art-direction.md) §"one scene first").
5. **Gate it**: `python scripts/check_composition.py <frames>` and `python scripts/qa_render.py <file>`.

```bash
cd examples/hello-reel
npm install
python ../../scripts/make_audio_bed.py --seconds 6 --out public/bed.wav
npm run typecheck && npm run render
```

---

## Example prompts

Agent prompts that actually exercise this skill:

> "Build a 30-second vertical reel for a coffee roaster. Full-canvas illustrated world, one continuous
> camera move, a character walking through a street at dawn. My voice-over is in `vo.wav` — cut on the
> syllables, karaoke captions, mixed to −16 LUFS."

> "Review `out/reel.mp4`. Find every frame where the bottom 170 px carry no content, every caption that
> touches a face, and any cut that does not land on a spoken word. Fix them, then re-render with audio."

> "Take this 8-scene storyboard and give me the shared world: one motif, five parallax layers, a value
> ladder. Do not draw eight separate cards."

> "Port scene 4 of this project to fframes as a spike. Match the still at 1080 wide; do not migrate the repo."

---

## Compatibility matrix

Only combinations actually exercised while producing this repository are marked **tested**.
Everything else is **expected** or **planned** — not claimed.

| Area | Version / status | Evidence |
| --- | --- | --- |
| Remotion | **4.0.548 — tested** | the reference film and the demo in `examples/` |
| Node.js | **26.12.1 — tested** (18+ expected) | both renders |
| OS | **Windows 11 — tested** (Linux/macOS expected) | renders + QA scripts |
| FFmpeg | **9.1 — tested** (6.1+ expected) | probing, loudness, contact sheets |
| Python | **3.12 — tested** (3.10+ expected) | QA + audio scripts |
| Headless Chromium | Remotion-managed — tested | `npx remotion browser ensure` |
| fframes | **planned, not implemented** | [`engines/fframes/`](engines/fframes/) is a design note |

No benchmark numbers are published: render time depends on your machine, the scene count and the
paint cost. Measure your own with `time npx remotion render …`.

---

## Usage examples

**A full-canvas scene with a camera** — the smallest complete unit:

```tsx
export const Scene01: React.FC<{scene: Scene}> = ({scene}) => (
  <Stage scene={scene} camera="push" origin="50% 46%">
    <Canvas>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wash)" />
      <path d={ridge(0.12, 940, 232, 700, cameraX)} fill="#2A2145" />
      <text x={84} y={250} fontFamily={fonts.display} fontSize={150}>ONE IDEA</text>
    </Canvas>
  </Stage>
);
```

**Captions from word times** — the pill follows the voice, not a timer:

```tsx
<CaptionTrack cues={scene.cues} offsetMs={(scene.startFrame * 1000) / 30} />
```

**The QA gate before delivery:**

```bash
python scripts/check_composition.py out/qa/*.jpg   # bottom band must not be empty
python scripts/qa_render.py out/final.mp4          # streams, loudness, silence, fast-start
```

---

## Repository layout

```
SKILL.md                  agent entry point (short, links out)
references/               the design system, one file per topic
engines/remotion/         working components: motion, prims, chrome, world, theme
engines/fframes/          porting notes (planned — no implementation yet)
reusable-components/      engine-neutral math + Python tooling
examples/hello-reel/      a complete 6-second demo project
scripts/                  QA gates + a dependency-light music-bed synthesiser
assets/                   demo render and stills (original artwork)
```

---

## Roadmap

Planned, not shipped — no dates promised:

- [ ] fframes spike: port one landscape scene and compare stills (see `engines/fframes/README.md`)
- [ ] voice-over transcription helper (word clock from a WAV without a cloud API)
- [ ] `init_project.py`: scaffold a new reel from the demo with one command
- [ ] a second example: kinetic-typography-only reel (no illustration)
- [ ] CI recipe (lint + render 3 frames + gates) as a reusable GitHub Action

---

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md). In short: one topic per reference file, code that ran, no
assets you cannot license, and every PR says what was tested and what was not.

## Security

No credentials, keys or tokens are stored in this repository. The scripts only touch local files and call
`ffmpeg`/`ffprobe`. See [`CONTRIBUTING.md`](CONTRIBUTING.md#security) for the review checklist.

## License

MIT for the original code and documentation — see [`LICENSE`](LICENSE) and the third-party
[`NOTICE`](NOTICE.md).

**Not included, on purpose:** the reference film's voice-over (a third-party TTS performance), its music
stem, and the bundled fonts. The demo's artwork and its synthesised bed are original and MIT-licensed.
See [`assets/README.md`](assets/README.md) for the per-asset audit.

## Credits

Built from a real production: a 52-second year-in-review reel, four full revisions, one approved cut.
The lessons file is the most valuable page in this repository — read it before you draw anything.
