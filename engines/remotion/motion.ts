/**
 * Frame-driven motion helpers. Everything is a pure function of the frame, so
 * Remotion can render any frame in isolation and two renders always match.
 */
import {Easing, interpolate, spring} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.85, 0.35);
export const easeInOut = Easing.bezier(0.62, 0.02, 0.2, 1);
export const snap = Easing.bezier(0.22, 0.86, 0.28, 1);

/** 0 -> 1 between two frames, clamped. */
export const ramp = (frame: number, from: number, to: number, easing = easeOut) =>
  to <= from ? (frame >= to ? 1 : 0) : interpolate(frame, [from, to], [0, 1], {...clamp, easing});

/** Anything with a spring: light objects get small mass, heavy ones get more. */
export const pop = (
  frame: number,
  fps: number,
  start: number,
  config: {mass?: number; damping?: number; stiffness?: number} = {},
) =>
  spring({
    frame: frame - start,
    fps,
    durationInFrames: 26,
    config: {mass: 0.62, damping: 13, stiffness: 170, ...config},
  });

/** Anticipation -> action -> settle, as a single 0..1 value around a beat. */
export const windup = (frame: number, beat: number, lead = 5, tail = 9) => {
  if (frame < beat - lead) return 0;
  if (frame < beat) return -0.16 * ramp(frame, beat - lead, beat, easeIn);
  return ramp(frame, beat, beat + tail);
};

/** A short shake that decays; use for impacts, not for every movement. */
export const shake = (frame: number, beat: number, amount = 3, length = 12) => {
  if (frame < beat || frame > beat + length) return 0;
  const t = (frame - beat) / length;
  return Math.sin(t * Math.PI * 5) * amount * (1 - t) ** 2;
};

/** Staggered child index helper: item i starts at start + i * step. */
export const stagger = (frame: number, start: number, index: number, step = 3) =>
  frame - (start + index * step);
