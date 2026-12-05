# Captions

Three-line summary: one pill, 3–5 words, karaoke on the active word; positioned below the face and above
the platform UI; never duplicated as scene text.

## The pill (1080×1920)

```tsx
const ms = (frame * 1000) / fps + offsetMs;                 // absolute voice time
const cue = cues.find(({startMs, endMs}) => ms >= startMs && ms < endMs);
let active = 0;
while (active + 1 < cue.words.length && ms >= cue.words[active + 1].startMs) active++;
const size = cue.text.length > 30 ? 51 : cue.text.length > 24 ? 55 : 59;
```

- `top: 1396`, width 900, centred; padding 13/30/17; radius 22.
- Background `rgba(9,6,16,0.86)`, inset hairline, 18 px soft shadow.
- Active word: ink text on the accent colour, radius 7, lifted 2 px.

## Positioning rule

Captions sit **below the subject's face**. If the face reaches that band, move the face — not the caption.
(Changing the caption's y per scene breaks the eye's rhythm across the film.)

A two-line caption is ~230 px tall; budget from its *top* edge, not the first baseline.

## Never duplicate

If the caption says it, the scene does not print it. Two lines of the same copy in one frame is the most
common "made by a machine" tell in the whole format.

## Long lines

Split at word boundaries into 3–5 word cues. A single 12-word cue is unreadable at phone size even if
it fits the pill.

## Check it

- Sample frames at maximum caption length (two lines) and confirm no face, no type and no key object is
  covered.
- Measure the text bounding box (`check_composition.py` → `textTop`/`textBottom`) and compare with the
  safe band.
