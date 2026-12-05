# Character animation and body mechanics

Three-line summary: phase is distance, not time; weight needs three cheap cues; poses change through an
`amp` channel, never by switching an enum on a frame.

## Rig constants (for a 560 px figure)

```tsx
const hipY = -H * 0.455, shoulderY = -H * 0.785;
const headR = H * 0.078, headY = -H * 0.885;   // ~6.4 heads tall
const L1 = H * 0.228, L2 = H * 0.222;          // thigh, calf
const LAT = H * 0.032;                         // lateral offset: two legs, not one post
```

## The walk (and the stride measurement)

```tsx
const t = phase * Math.PI * 2;
const swing = 0.38 * amp;
const hipA = (air ? 0.52 : Math.sin(t) * swing) + (idle ? 0.07 : 0.03);
const kneeA = air ? 0.95 : idle ? 0.1 : Math.max(0, -Math.sin(t - 0.7)) * 1.05 * amp;
// joint chain: knee = hip + sin(hipA)*L1 ; ankle = knee + sin(hipA - kneeA)*L2
```

**Measure the stride, then drive the phase by distance.** Foot travel at the two extremes was ≈ 231 px
for this rig, so:

```tsx
const phase = (worldX - startX) / 240;   // 240 ≈ 231 + 4 % margin
```

Advancing the phase with time instead of distance produced a **27 % foot slide** — the single most
visible defect of the earlier builds.

## Weight, three cheap cues

```tsx
<g transform={`translate(${Math.sin(t) * H * 0.008} ${-Math.abs(Math.sin(t)) * H * 0.013})`}>
  <g transform={`rotate(${lean - hipA * 6} 0 ${hipY})`}>…</g>
</g>
```

1. body rises on the passing pose (1.3 % H);
2. sways over the planted foot (0.8 % H);
3. torso counter-rotates against the hip angle (~6°).

Scale all three to zero in idle/air poses or they will pop.

## Never snap a pose

```tsx
const stopping = ramp(abs, arrive - 10, arrive + 6, easeOut) * (1 - ramp(abs, jump - 6, jump + 2));
<Hiker pose={stopping > 0.35 ? 'idle' : 'walk'} amp={1 - stopping * 0.94} />
```

`amp` scales swing, knee flexion and arm swing. 8–16 frames is enough to read as a settle.

## Jumps and landings

```tsx
const arc = jumping ? Math.sin(jumpT * Math.PI) * 196 : 0;
const squash = landing ? 1 - 0.12 * Math.sin((landT / 9) * Math.PI) : 1;   // 9 frames
```

Camera holds while airborne; it resumes on the landing frame, not before.

## Leave the feet on the ground

- The boot is drawn at the ankle and rotated by a fraction of the calf angle (`angle * 0.55`).
- If the swing foot dips below the surface, raise it with a small additive lift during swing, not by
  rotating the whole leg.
- If the cycle still reads wrong at 500 px, **change the symbol**: a sliding silhouette with a long
  shadow beats a broken walk. Decide early, not at render time.

## Check it

Render 8 consecutive frames of a stride as a strip. The planted foot must not move horizontally; the
swing foot must clear the ground; the hips must not jump between frames.
