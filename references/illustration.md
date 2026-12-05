# Professional vector illustration

Three-line summary: filled shapes for bodies and masses, strokes only for thin limbs; ground is a
lit rim plus strata, not a line; scatter everything with deterministic noise. SVG-first, no raster.

## Build order for a scene

1. full-bleed wash (gradient + one light source)
2. far silhouettes (ridge functions)
3. mid mass + treeline
4. subject plane: the ground edge, strata, scattered detail
5. subject (character/object)
6. foreground silhouettes cropped by the edges
7. light: one warm key, one cool rim
8. type

## Ground that does not look like a chart

```tsx
{/* lit rim: soft, low opacity — never a 2 px lime line */}
<path d={surface} fill="none" stroke="#6C589B" strokeWidth={3.5} opacity={0.5} />
<path d={surface} fill="none" stroke="#55437F" strokeWidth={13} opacity={0.16} />

{/* strata, clipped to the earth */}
{[0,1,2,3,4,5].map(i => (
  <path key={i} d={`M-40 ${1450 + i*96} C 200 ${1430+i*96}, 420 ${1472+i*96}, 700 ${1442+i*96}
    C 900 ${1415+i*96}, 1010 ${1468+i*96}, 1120 ${1446+i*96}`}
    fill="none" stroke={i % 2 ? '#332755' : '#241A3C'} strokeWidth={i % 2 ? 7 : 16} opacity={0.55} />
))}
```

## Deterministic scatter (never `Math.random`)

```ts
const rnd = (i: number, salt = 1) => {
  const v = Math.sin(i * 127.1 * salt + 311.7 * salt) * 43758.5453;
  return v - Math.floor(v);
};

// grass: skip ~40 %, vary height and lean
{Array.from({length: 96}, (_, i) => {
  if (rnd(i, 5) < 0.42) return null;
  const h = 11 + rnd(i, 3) * 30;
  const lean = (rnd(i, 6) - 0.5) * h * 0.9;
  return <path key={i} d={`M${x-3} ${y} Q${x+lean*0.3} ${y-h*0.55} ${x+lean} ${y-h} Z`} />;
})}
```

## Voids and cracks

A gap is a **V**, not a widening black trapezoid:

```tsx
<path d={`M${lx} ${ly} L${rx} ${ry} L${(lx+rx)/2 + 14} 1560 L${(lx+rx)/2 - 14} 1560 Z`} fill="url(#void)" />
<path d={`M${lx-92} ${ly-4} q64 -14 92 6 l0 12 q-60 10 -92 -6 z`} fill="#4A3D6C" />
```

Fog at the bottom, roots over the lip, two tipped slivers of turf. That reads as depth; a black
rectangle reads as a road.

## Detail budget

- < 8 px on the final raster → cut it.
- > 25 % of the frame → give it internal structure (seams, folds, strata).
- A character's face: hair mass with a fringe, an ear, a nose, shoulders. Circle + dots + smile = emoji.

## Check it

Silhouette test (fill black), then a thumbnail at 270 px wide. If the thumbnail reads, it works on a phone.
