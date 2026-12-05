/**
 * Persistent chrome: paper, top bar, captions, and the camera the artwork sits
 * inside. Scenes are full-bleed in v2, so the chrome is thinner and the stage is
 * a camera, not a frame.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeIn, easeInOut, easeOut, pop, ramp, shake} from './motion';
import {fonts, layout, palette, tabular} from './theme';

export type CueWord = {text: string; startMs: number; endMs: number};
export type Cue = {startMs: number; endMs: number; text: string; words: CueWord[]};
export type Scene = {
  id: number;
  headline: string;
  kicker: string;
  startFrame: number;
  frames: number;
  voiceEndFrame: number;
  cues: Cue[];
  beats: Record<string, number>;
  captionTiming: string;
};

/** Light position and temperature per beat: the reel warms up as it gets honest. */
export const sceneTint: Record<number, {glow: string; x: number; y: number; warm?: boolean}> = {
  1: {glow: palette.lime, x: 0.72, y: 0.26},
  2: {glow: palette.mint, x: 0.28, y: 0.34},
  3: {glow: palette.coral, x: 0.66, y: 0.64},
  4: {glow: palette.lime, x: 0.24, y: 0.7},
  5: {glow: palette.warm, x: 0.5, y: 0.58, warm: true},
  6: {glow: palette.coral, x: 0.32, y: 0.3, warm: true},
  7: {glow: palette.lilac, x: 0.6, y: 0.5},
  8: {glow: palette.lime, x: 0.34, y: 0.36},
  9: {glow: palette.plum, x: 0.5, y: 0.44, warm: true},
  10: {glow: palette.warm, x: 0.5, y: 0.56, warm: true},
  11: {glow: palette.mint, x: 0.7, y: 0.46},
};

export const Backdrop: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const tint = sceneTint[scene.id];
  const breathe = Math.sin((frame + scene.startFrame) / 52) * 0.5 + 0.5;
  const warm = tint.warm ? 1 : 0;
  return (
    <AbsoluteFill style={{background: palette.ink}}>
      <AbsoluteFill style={{
        backgroundImage: `radial-gradient(125% 80% at ${tint.x * 100}% ${tint.y * 100}%, ` +
          `${warm ? `${palette.warm}26` : `${tint.glow}1f`} 0%, rgba(15,11,25,0) 64%)`,
        opacity: 0.5 + 0.16 * breathe,
      }} />
      <AbsoluteFill style={{
        backgroundImage: `radial-gradient(60% 40% at 50% 96%, rgba(255,110,94,${0.05 + 0.1 * warm}) 0%, rgba(0,0,0,0) 70%)`,
      }} />
      <AbsoluteFill style={{
        backgroundImage: 'radial-gradient(rgba(183,168,232,0.15) 1.4px, rgba(0,0,0,0) 1.4px)',
        backgroundSize: '28px 28px',
        opacity: 1 - 0.45 * warm,
        maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.05) 60%, rgba(0,0,0,0))',
        WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.05) 60%, rgba(0,0,0,0))',
      }} />
      {/* Only a caption pool: the art owns the frame, including the bottom edge.
          v3 painted the lower third solid ink, which erased full-canvas work. */}
      <AbsoluteFill style={{
        background: 'linear-gradient(to bottom, rgba(9,6,16,0) 86%, rgba(9,6,16,0.35) 100%)',
      }} />
    </AbsoluteFill>
  );
};

export const TopBar: React.FC<{scene: Scene; total: number; brand?: string}> = ({
  scene, total, brand = 'REKAP HIDUP',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = scene.id === 1 ? 1 : pop(frame, fps, 0, {mass: 0.45, damping: 15, stiffness: 200});
  const press = shake(frame, scene.beats.nyerah ?? -99, 2.2, 9);
  return (
    <div style={{
      position: 'absolute', left: layout.pad, top: layout.topBar, width: layout.contentW,
      fontFamily: fonts.ui, color: palette.cream,
      transform: `translateY(${(1 - enter) * -14 + press}px)`, opacity: 0.5 + 0.5 * enter,
    }}>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
        <span style={{fontSize: 21, fontWeight: 800, letterSpacing: 4.4, textTransform: 'uppercase'}}>
          {brand}
        </span>
        <span style={{...tabular, fontSize: 21, fontWeight: 700, color: palette.creamDim, letterSpacing: 2}}>
          {String(scene.id).padStart(2, '0')}
          <span style={{opacity: 0.5}}> / {String(total).padStart(2, '0')}</span>
        </span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${total}, 1fr)`, gap: 6, marginTop: 12}}>
        {Array.from({length: total}, (_, index) => {
          const id = index + 1;
          const done = id < scene.id;
          return (
            <div key={id} style={{
              height: done || id === scene.id ? 5 : 2,
              background: id === scene.id ? palette.lime : done ? palette.cream : palette.line,
              opacity: id === scene.id ? 1 : done ? 0.5 : 0.8,
            }} />
          );
        })}
      </div>
    </div>
  );
};

/** Marker-highlighted karaoke captions. Active word gets the lime pen. */
export const CaptionTrack: React.FC<{cues: Cue[]; offsetMs: number}> = ({cues, offsetMs}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame * 1000) / fps + offsetMs;
  const cue = cues.find(({startMs, endMs}) => ms >= startMs && ms < endMs);
  if (!cue) return null;
  let active = 0;
  while (active + 1 < cue.words.length && ms >= cue.words[active + 1].startMs) active++;
  const age = ms - cue.startMs;
  const enter = Math.min(1, age / 80);
  const size = cue.text.length > 30 ? 51 : cue.text.length > 24 ? 55 : 59;
  return (
    <div style={{
      position: 'absolute', left: (layout.width - layout.captionW) / 2, top: layout.captionTop,
      width: layout.captionW, textAlign: 'center',
      fontFamily: fonts.ui, fontWeight: 800, fontSize: size, lineHeight: 1.12,
      letterSpacing: -0.8, transform: `translateY(${(1 - enter) * 8}px)`,
    }}>
      <div style={{
        display: 'inline-block', maxWidth: layout.captionW, padding: '13px 30px 17px',
        borderRadius: 22, background: 'rgba(9,6,16,0.86)',
        boxShadow: 'inset 0 0 0 1.5px rgba(183,168,232,0.2), 0 18px 44px rgba(0,0,0,0.4)',
      }}>
        {cue.words.map((word, index) => (
          <React.Fragment key={index}>
            {index > 0 ? ' ' : null}
            <span style={index === active ? {
              color: palette.ink, background: palette.lime, borderRadius: 7,
              padding: '0 5px 2px', display: 'inline-block', transform: 'translateY(-2px)',
            } : {color: palette.cream}}>
              {word.text}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export type Camera = 'push' | 'pull' | 'pan-left' | 'pan-right' | 'still';

/**
 * The artwork layer is a camera, not a card: each scene gets one slow move that
 * keeps running across the cut, so the picture never stops breathing.
 */
export const Stage: React.FC<{
  scene: Scene;
  camera: Camera;
  children: React.ReactNode;
  /** Legacy scenes draw into the y=250 art band; rebuilt scenes use the whole frame. */
  top?: number;
  /** Camera pivot for the slow move. Rebuilt scenes sit lower than the type band. */
  origin?: string;
}> = ({
  scene, camera, children, top = 0, origin = '50% 36%',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inSpring = pop(frame, fps, 0, {mass: 0.8, damping: 15, stiffness: 150});
  const t = frame / Math.max(scene.frames, 1);
  const eased = easeInOut(t);
  const zoom = camera === 'push' ? 1 + 0.035 * eased
    : camera === 'pull' ? 1.045 - 0.045 * eased
      : 1 + 0.012 * eased;
  const pan = camera === 'pan-left' ? -18 * eased : camera === 'pan-right' ? 18 * eased : -6 * eased;
  return (
    <div style={{
      position: 'absolute', left: 0, top,
      width: layout.width, height: layout.stageH - top,
      transformOrigin: origin,
      transform: `translate(${pan}px, ${(1 - inSpring) * 40}px) scale(${zoom * (0.985 + 0.015 * inSpring)})`,
    }}>
      {children}
    </div>
  );
};

/** A lime bar that swipes across the frame on every cut. */
export const CutShutter: React.FC<{scene: Scene}> = ({scene}) => {
  if (scene.id === 1) return null;
  const frame = useCurrentFrame();
  const progress = ramp(frame, -2, 8, easeOut);
  if (progress <= 0 || progress >= 1) return null;
  return (
    <div style={{
      position: 'absolute', left: -40, top: 246,
      width: layout.width + 80, height: 4, overflow: 'hidden', borderRadius: 2,
    }}>
      <div style={{
        width: '100%', height: '100%', background: palette.lime,
        transform: `translateX(${(progress - 1) * 104}%)`, opacity: 0.85 * (1 - progress * 0.4),
      }} />
    </div>
  );
};

/** Small honest label for anything that looks like a statistic. */
export const IllustrationTag: React.FC<{x: number; y: number; opacity?: number}> = ({x, y, opacity = 1}) => (
  <g opacity={opacity} transform={`translate(${x} ${y})`}>
    <rect x={0} y={-22} width={188} height={34} rx={17} fill="none"
      stroke={palette.lineStrong} strokeWidth={1.6} />
    <text x={94} y={1} textAnchor="middle" fill={palette.lilac} fontFamily={fonts.ui}
      fontSize={16} fontWeight={800} letterSpacing={2.4}>
      ANGKA ILUSTRASI
    </text>
  </g>
);

/** Unused import guard: easeIn is kept for scenes that need a hard stop. */
export const _easing = {easeIn};
