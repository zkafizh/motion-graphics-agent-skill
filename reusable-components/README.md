# Reusable components

Two kinds of reusable material:

## Engine-neutral (this folder)

| file | what | why it travels |
| --- | --- | --- |
| `svg/world-math.ts` | `rnd`, `wrap`, `ridge`, `makeGround` | plain maths over world coordinates; no React, no engine |

Copy them into any renderer. They produce seamless silhouettes and terrain profiles from a seed and a
period — the two functions that make a pan look infinite.

## Engine-specific (sibling folders)

| folder | contents |
| --- | --- |
| `../engines/remotion/` | the working components: canvas, camera, captions, world, hiker, theme |
| `../scripts/` | QA gates and the audio-bed synthesiser (they read files, not engines) |

## Using `world-math.ts` without Remotion

```ts
import {makeGround, ridge, rnd} from './world-math';

const ground = makeGround([[0, 1200], [600, 1180], [1200, 1120], [1800, 980]]);
const far = ridge(0.12, 940, 232, 700, cameraX);   // an SVG path `d` string
const tuftHeight = 12 + rnd(i, 3) * 30;            // deterministic, per frame
```

## What is NOT reusable

Anything tied to one show: copy, scene ids, brand strings, palette values. Those live in the project's
`theme.ts`, `timeline.json` and `content/`.
