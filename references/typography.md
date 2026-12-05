# Kinetic typography

Three-line summary: one display word per beat, revealed by a mask, sitting inside a measured safe band.
Two faces with two jobs — never mixed inside one block.

## The two faces

| role | face | size at 1080 wide |
| --- | --- | --- |
| the one big line | heavy display (Archivo/Impact class) | 100–170 px |
| kicker, note, caption | UI sans | 21–59 px |

Bring your own font binaries. The reference project used OFL fonts; this repository ships none.

## Mask reveal, not fade

```tsx
<clipPath id="s1-clip"><rect x={56} y={204} width={940} height={152} /></clipPath>
<text x={84} y={330} fontSize={138} clipPath="url(#s1-clip)"
  transform={`translate(0 ${(1 - reveal) * 152})`}>ONE IDEA</text>
```

The glyph rises out of a hole in the page. An opacity fade reads as a PowerPoint build.

## Safe band (1080×1920 Reel)

```
platform bar     0–165     ← never put a kicker here
kicker           205
headline         250–700
captions         1396–1625
platform UI      1625+
```

A kicker at y 96 collides with the progress bar — this happened and shipped once.

## Collisions are arithmetic

Check the cap-height box against every disc and card:

```python
def hits(text_box, circle):
    x0, y0, x1, y1 = text_box
    cx, cy, r = circle
    return x0 < cx + r and x1 > cx - r and y0 < cy + r and y1 > cy - r
```

A moon behind a headline is a composition decision; a moon *through* the headline is a bug.

## Holding the last question

- The final beat gets ≥ 0.8 s of held type with no caption.
- Add the tail in the **generator** (`TAIL_SECONDS`), rebuild the timeline, then re-render. Hand-editing
  the JSON is lost on the next build.

## Check it

Render the frame at the moment of maximum text overlap. Measure the text bounding box from pixels
(`check_composition.py` reports `textTop`/`textBottom`), then look at it.
