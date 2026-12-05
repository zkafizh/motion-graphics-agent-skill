# Voice-over synchronisation — the timeline contract

Three-line summary: the recording is the only clock; one generated JSON holds every scene start, cue,
word time and beat; nothing in the art layer hardcodes a duration.

## The schema

```jsonc
{
  "fps": 30, "width": 1080, "height": 1920,
  "totalFrames": 1582,
  "voiceDurationSec": 50.93,
  "scenes": [{
    "id": 6, "headline": "HAMPIR NYERAH", "kicker": "Tapi nyoba lagi",
    "startFrame": 692, "frames": 110,
    "cues": [{
      "startMs": 23050, "endMs": 25130,
      "text": "Berapa kali lu hampir nyerah?",
      "words": [{"text": "Berapa", "startMs": 23050, "endMs": 23380}]
    }],
    "beats": {"nyerah": 718, "lagi": 772}
  }]
}
```

## Rules

- **S1** Scene starts land on the first word of an anchor phrase, never on a guessed interval.
- **S2** Beats are word times, rebased per scene (`beat - scene.startFrame`). Art reads local beats;
  cross-scene logic reads the absolute frame (`scene.startFrame + frame`).
- **S3** Pauses in the recording are hard boundaries: a word never crosses a silence.
- **S4** Cue text is 3–5 words, split on word boundaries.
- **S5** One scene may hold several beats; the art animates on beats, the camera ignores them.
- **S6** Extend the film via the generator's `TAIL_SECONDS`, then rebuild — never by hand-editing JSON.

## Producing it (no cloud API)

1. One ASR pass over the WAV → word list with rough times (commit the result).
2. Re-time words onto the **speech runs** found by RMS hysteresis (pauses become hard boundaries).
3. Split each run by syllable weight blended with the ASR durations.
4. Place scenes at the first word of their anchor phrase; compute beats the same way.
5. Diff the rebuilt JSON against the previous one: cues, beats and start frames must match except where
   you meant to change them.

## Using it

```tsx
<Sequence from={scene.startFrame} durationInFrames={scene.frames}>
  <SceneLayer scene={{...scene, beats: rebase(scene.beats)}} />
</Sequence>
<CaptionTrack cues={scene.cues} offsetMs={(scene.startFrame * 1000) / 30} />
```

For a shot that spans scenes (one camera move across three cuts), derive everything from the absolute
frame and the cuts become invisible:

```tsx
const abs = scene.startFrame + frame;
const worldX = walkTo(abs);
```

## Check it

- Every cue's first word starts within one frame of the audio's speech onset.
- Scenes sum to `totalFrames`; no gaps, no overlaps.
- The last cue ends before the final frame, and the final frame holds for ≥ 0.8 s.
