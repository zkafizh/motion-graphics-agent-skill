# Sound design and audio mixing

Three-line summary: one mastered stem (voice + bed + SFX), −16 LUFS integrated, ≤ −1 dBTP, and a bed
ducked under the voice. Measure with `ebur128`, never by ear alone.

## Targets (short-form)

| metric | target | why |
| --- | --- | --- |
| integrated loudness | **−16 LUFS** (tolerance ±0.5) | platform normalisation |
| true peak | **≤ −1 dBTP** | lossy encode headroom |
| LRA | ≤ 4 LU | short-form keeps a tight dynamic range |
| bed under voice | 10–12 dB below | intelligibility |

## The mix shape that worked

- 4 chords, 92 BPM, one chord per beat section — never a chord change under a cut.
- Bed ducked with a sidechain-style envelope keyed to the voice, ~11 dB.
- 22 SFX cues, each within ±2 frames of a cut/landing, peaks −13 to −19 dBFS.
- Master limiter at −2.5 dBFS, then the platform target.

## Engine gain offsets

Some renderers apply a constant gain to the imported stem. Diagnose before "fixing":

```bash
# same 1-second window in the source and in the render
ffmpeg -hide_banner -nostats -ss 20 -t 1 -i out/final.mp4 -af astats=metadata=1:reset=0 -f null -
ffmpeg -hide_banner -nostats -ss 20 -t 1 -i public/master.wav -af astats=metadata=1:reset=0 -f null -
```

- **Constant** offset (e.g. −3.0 dB in every window) → the master is fine; master to target after the
  render, or leave it if it already lands on −16.
- **Varying** offset or dropouts → the stem is being processed incorrectly; fix the pipeline.

## Muxing and fast-start

```bash
ffmpeg -y -i raw.mp4 -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11"        -c:a aac -b:a 160k -ar 48000 -movflags +faststart final.mp4
```

Video is copied; only audio is re-encoded. Verify with `qa_render.py`.

## A bed you can generate

`scripts/make_audio_bed.py` synthesises a chord pad, a pluck arpeggio and a soft kick with numpy only,
then peak-limits to −2.5 dBFS. Use it for demos, temp mixes and tests — not as a substitute for a
composer on a client job.

## Check it

`ffmpeg -i final.mp4 -map 0:a -af ebur128=peak=true -f null -` → read `I:` and `Peak:`.
Then listen to 5 s at the intro, one transition, and the last 5 s.
