# Art direction — the frame is a place

Three-line summary: art owns the whole raster, depth comes from value and parallax, and the camera
moves through one world instead of staging cards. These rules are engine-independent.

## 1. Canvas

The composition is 1080×1920 (9:16). Art, ground, environment and foreground silhouettes run to every
edge — **including under the platform UI**. Only essential text and the subject's face stay inside the
interface band.

Typical band for a 1080×1920 Reel: header 0–165 (platform bar), kicker ≥ 205, headline 300–700,
subject 700–1400, captions 1396–1625, UI 1625+.

Draw order is law: **art → transition bar → top bar → captions**. A full-bleed stage drawn last will
silently cover the progress bar (a real bug from this project).

## 2. Depth: five planes, measured parallax

| plane | parallax on camera x | typical content |
| --- | --- | --- |
| sky | 0.00–0.05 | gradient, stars, clouds |
| far | 0.10–0.15 | ridges, haze |
| mid | 0.28–0.55 | hills, treeline, far buildings |
| subject | 1.00 | the ground the subject stands on |
| near | 1.20–1.40 | grass, rocks, cropped props |

Ratios within 0.15 of each other merge into one plane; beyond ~1.4 the near plane feels detached.

## 3. Value ladder (check in greyscale first)

```
foreground silhouette   #0A0714   ← darkest
subject ground          #241A3E
mid hills               #2A1E45
sky near horizon        #3B2B60
far ridge               #4A3A72
moon / key light        #FFF3D6   ← brightest
```

The classic failure is an inverted ladder — a ground lighter than the hills behind it. Depth collapses
and no amount of detail fixes it.

## 4. Camera

One slow move per scene, surviving the cut:

| move | when |
| --- | --- |
| push (1.00 → 1.035) | reveal a subject, payoff |
| pull (1.045 → 1.00) | open a world, establishing |
| pan (≤ 20 px) | keep a still composition alive |
| still + drift | dialogue, reading beats |

```tsx
const eased = easeInOut(frame / scene.frames);
const zoom = camera === 'push' ? 1 + 0.035 * eased : camera === 'pull' ? 1.045 - 0.045 * eased : 1.012;
const pan = camera === 'pan-right' ? 18 * eased : -6 * eased;
```

## 5. One scene first

Build a single scene to the final quality bar and inspect it as a still before building the rest.
Cheap to change at one scene; expensive after eleven.

Migrating a legacy project: give the canvas an `offset` and move scenes in one at a time
(`top={full ? 0 : 250}`) — never a big-bang rewrite of every scene.

## 6. Check it

- Fill the frame black, turn on flat colour: is every band occupied?
- Squint: is there one dominant shape?
- Export one still at delivery resolution and look at it on a phone-sized crop.
