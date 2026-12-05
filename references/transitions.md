# Scene choreography and transitions

Three-line summary: cuts land on syllables; a transition is either a graphic wipe or a continuity of
place; never a fade-to-black between beats.

## Two acceptable transitions

1. **Graphic wipe** — a 4 px accent bar crossing 100 % in 8 frames on the cut.
   ```tsx
   const progress = ramp(frame, -2, 8, easeOut);
   transform: `translateX(${(progress - 1) * 104}%)`
   ```
2. **Continuity cut** — the same world, a new framing, driven by one camera function so nothing
   re-stages. This is what makes three scenes feel like one shot.

## Anti-patterns

- fade through black between every beat (reads as a slideshow);
- the same wipe reversed on alternate cuts;
- zoom-punch instead of a transition;
- re-staging the world on every cut so the viewer re-orients each time.

## Continuity across scenes

Derive every moving value from the absolute frame:

```tsx
const abs = scene.startFrame + frame;
const worldX = walkTo(abs);        // one path across three cuts
const cameraX = worldX - lead + CHAR_X + creep;
```

If the numbers match at the seam, the cut is invisible even though three `<Sequence>`s mount.

## Entering and leaving a scene

- Subject enters during the first 6–10 frames; it must not be mid-action on frame 0.
- A scene ends on a settled pose, not mid-stride, unless the cut is a hard cut on motion.
- The last scene holds; do not cut away from the final question.

## Check it

Sample frames 2 before and 2 after every cut. The composition should change; the world should not jump.
