# Remotion engine adapter

The working components, lifted from the approved production. Plain `.ts`/`.tsx`, no build step —
copy what you need into `src/`.

## Files

| file | exports | use |
| --- | --- | --- |
| `motion.ts` | `easeOut`, `easeInOut`, `snap`, `ramp`, `pop`, `windup`, `shake`, `stagger` | pure frame helpers |
| `prims.tsx` | `Canvas`, `Kicker`, `Note`, `Slam`, `Rule`, `Check`, `Dots` | full-frame canvas + type |
| `chrome.tsx` | `Stage`, `CaptionTrack`, `TopBar`, `CutShutter`, `Backdrop`, `IllustrationTag` | camera + captions + bars |
| `world.tsx` | `Scenery`, `Ground`, `Foreground`, `Hiker`, `ridge`-adjacent helpers, `groundAt` | one illustrated world |
| `theme.ts` | `palette`, `layout`, `fonts`, `tabular` | the only place colour lives |

## Wiring

```tsx
<AbsoluteFill style={{background: palette.ink}}>
  <Audio src={staticFile('master.wav')} />
  {scenes.map((scene) => (
    <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.frames}>
      <SceneLayer scene={rebaseScene(scene)} />
    </Sequence>
  ))}
</AbsoluteFill>
```

Draw order inside a scene — **art under chrome**:

```tsx
<Backdrop scene={scene} />
<Stage scene={scene} camera={CAMERA[scene.id]} top={full ? 0 : 250} origin={origin}>
  <Art scene={scene} />
</Stage>
<CutShutter scene={scene} />
<TopBar scene={scene} total={total} brand="YOUR SHOW" />
<CaptionTrack cues={scene.cues} offsetMs={(scene.startFrame * 1000) / 30} />
```

## Gotchas (each one cost time)

1. **Fonts.** Register them with `delayRender` + `document.fonts.load`, or frame 0 renders fallback glyphs.
2. **Full-bleed stage covers chrome.** `Stage` is absolutely positioned and opaque; anything drawn before it disappears.
3. **Audio in previews.** A review composition without `<Audio>` renders silent — never ship it as the delivery render.
4. **Determinism.** `Math.random` breaks parallel rendering; use the `rnd(i, salt)` helper.
5. **`--scale`.** Render at delivery size and scale in ffmpeg, or pass `--scale=0.5` for direction-only previews —
   coordinates are authored for 1080×1920.
6. **Constant gain.** Remotion applied −3 dB to the imported stem in the reference project. Diagnose before "fixing".

## Adapting

- `theme.ts` is the first file to replace: palette, layout bands, two faces.
- `TopBar` takes `brand` — pass your own, the default is the reference show's name.
- `world.tsx` expects `palette.lime` for rim highlights; keep that key in your palette.
