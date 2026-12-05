/**
 * The shared illustrated world: a night landscape the camera tracks through,
 * and the hiker who walks it. Used by the journey sequence (scenes 06-08).
 *
 * Everything here is a pure function of (cameraX, cameraY), so the three scenes
 * continue the same world across their cuts. The earth fills the frame to the
 * bottom edge; only the sky is a painted field.
 */
import React from 'react';
import {palette} from './theme';

/** Screen x the hiker stays at; the world moves under him. */
export const CHAR_X = 396;
/** Screen y his feet stand on when the camera is level with him. */
export const CHAR_Y = 1236;
/** Where the far mountains sit, relative to the hiker. */
export const HORIZON = 640;

export const SKY_TOP = '#120D1F';
export const SKY_MID = '#1B1430';
export const FAR = '#4A3A72';
export const MID = '#2A1E45';
export const NEAR = '#1A1230';
export const SOIL = '#241A3E';
export const SOIL_EDGE = '#7C68A8';

/** Terrain control points, in world x. Art-directed: flat, gap, flat, then a real climb. */
const PTS: [number, number][] = [
  [0, 1282], [300, 1274], [600, 1268], [820, 1264],
  [1150, 1262], [1400, 1258],
  [1560, 1248], [1700, 1214], [1820, 1160], [1930, 1108],
  [2020, 1092], [2100, 1112], [2180, 1082],
  [2300, 1010], [2420, 940], [2540, 878], [2660, 828],
  [2800, 792], [2960, 770], [3150, 758],
];

/** Ground height at a world x, in world y. */
export function groundAt(wx: number): number {
  if (wx <= PTS[0][0]) return PTS[0][1];
  const last = PTS[PTS.length - 1];
  if (wx >= last[0]) return last[1];
  for (let i = 0; i < PTS.length - 1; i += 1) {
    const [x0, y0] = PTS[i];
    const [x1, y1] = PTS[i + 1];
    if (wx >= x0 && wx <= x1) {
      const t = (wx - x0) / (x1 - x0);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return last[1];
}

/** The gap the hiker has to cross. */
export const CHASM = {from: 886, to: 1024} as const;

/** Screen position of a world point for a given camera. */
export const toScreen = (wx: number, cameraX: number) => wx - cameraX + CHAR_X;

const wrap = (v: number, p: number) => ((v % p) + p) % p;
/** Deterministic 0..1 noise, so scattered detail never flickers between frames. */
const rnd = (i: number, salt = 1) => {
  const v = Math.sin(i * 127.1 * salt + 311.7 * salt) * 43758.5453;
  return v - Math.floor(v);
};

/** A seamless ridge line: periodic in world x, so the camera can pan forever. */
const ridge = (par: number, period: number, amp: number, base: number, cameraX: number) => {
  const off = cameraX * par;
  let d = '';
  for (let sx = -40; sx <= 1120; sx += 12) {
    const u = ((sx + off) / period) * Math.PI * 2;
    const f = 0.5 * Math.sin(u) + 0.3 * Math.sin(2 * u + 1.7) + 0.2 * Math.sin(3.3 * u + 0.4);
    const y = base - amp * (0.6 + 0.4 * f);
    d += `${d ? ' L' : 'M'}${sx.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};

/** Sky, far ridges and the mid hills. Parallax only; the ground does the work. */
export const Scenery: React.FC<{cameraX: number; cameraY: number; horizon: number; dim?: number}> = ({
  cameraX, cameraY, horizon, dim = 0,
}) => {
  const far = ridge(0.12, 940, 232, horizon + 60, cameraX);
  const mid = ridge(0.3, 640, 162, horizon + 176, cameraX);
  const near = ridge(0.52, 470, 96, horizon + 268, cameraX);

  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#150E28" />
          <stop offset="0.4" stopColor={SKY_MID} />
          <stop offset="0.72" stopColor="#2A1E4A" />
          <stop offset="1" stopColor="#3B2B60" />
        </linearGradient>
        <radialGradient id="moon" cx="0.5" cy="0.5">
          <stop offset="0" stopColor="#FFF3D6" stopOpacity="0.85" />
          <stop offset="0.42" stopColor="#FFC98F" stopOpacity="0.14" />
          <stop offset="1" stopColor="#FFC98F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A3A6B" stopOpacity="0" />
          <stop offset="0.45" stopColor="#4A3A6B" stopOpacity="0.3" />
          <stop offset="1" stopColor="#4A3A6B" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />

      {/* stars: two sizes, only above the hills */}
      <g>
        {Array.from({length: 54}, (_, i) => {
          const x = wrap(i * 191 + 37, 1080);
          const y = 46 + wrap(i * 263, Math.max(80, horizon - 120));
          const r = 0.9 + ((i * 37) % 15) / 10;
          return <circle key={i} cx={x} cy={y} r={r} fill="#E8E2FF"
            opacity={0.18 + ((i * 53) % 60) / 100} />;
        })}
      </g>

      <circle cx={878} cy={horizon - 322} r={214} fill="url(#moon)" />
      <circle cx={878} cy={horizon - 322} r={58} fill="#FFF3D6" opacity={0.94} />
      <circle cx={860} cy={horizon - 338} r={11} fill="#E6DCC2" opacity={0.4} />
      <circle cx={896} cy={horizon - 300} r={8} fill="#E6DCC2" opacity={0.32} />

      {/* thin cloud bands, the slowest layer of all */}
      <g opacity={0.3}>
        {[0, 1, 2].map((i) => {
          const x = wrap(i * 470 - cameraX * 0.05, 1600) - 260;
          return <ellipse key={i} cx={x + 180} cy={horizon - 360 + i * 44} rx={260 + i * 60}
            ry={13 + i * 4} fill="#332852" />;
        })}
      </g>

      {/* far ridges with a rim of moonlight on the crest */}
      <g opacity={0.9 - 0.3 * dim}>
        <path d={`${far} L1120 1930 L-40 1930 Z`} fill={FAR} opacity={0.42} />
        <path d={far} fill="none" stroke="#7A66A8" strokeWidth={3} opacity={0.35} />
        <path d={`${mid} L1120 1930 L-40 1930 Z`} fill={MID} opacity={0.92} />
        <path d={mid} fill="none" stroke="#4A3A72" strokeWidth={2.5} opacity={0.4} />
        <path d={`${near} L1120 1930 L-40 1930 Z`} fill={NEAR} />
      </g>

      {/* pines on the near ridge: two rows, varied so the line never combs */}
      <g opacity={0.95 - 0.3 * dim}>
        {[1, 0].map((row) => (
          <g key={row} fill={row ? '#1A1230' : '#120C20'} opacity={row ? 0.75 : 0.96}>
            {Array.from({length: 26}, (_, i) => {
              const k = i + row * 13;
              if (rnd(k, 7) < 0.22) return null;
              const x = wrap(k * 86 - cameraX * (row ? 0.44 : 0.52), 2220) - 220;
              const h = (44 + rnd(k, 3) * 86) * (row ? 0.72 : 1);
              const u = ((x + cameraX * 0.52) / 470) * Math.PI * 2;
              const crest = 0.5 * Math.sin(u) + 0.3 * Math.sin(2 * u + 1.7) + 0.2 * Math.sin(3.3 * u + 0.4);
              const by = horizon + 268 - 96 * (0.6 + 0.4 * crest) + (row ? -30 : 0);
              return (
                <g key={k}>
                  <path d={`M${x} ${by} l-${h * 0.3} 0 l${h * 0.3} ${-h * 0.58} l${h * 0.3} ${h * 0.58} Z`} />
                  <path d={`M${x} ${by - h * 0.36} l-${h * 0.22} 0 l${h * 0.22} ${-h * 0.44} l${h * 0.22} ${h * 0.44} Z`} />
                  <path d={`M${x} ${by - h * 0.68} l-${h * 0.13} 0 l${h * 0.13} ${-h * 0.3} l${h * 0.13} ${h * 0.3} Z`} />
                  <rect x={x - 2} y={by} width={4} height={h * 0.16} />
                </g>
              );
            })}
          </g>
        ))}
      </g>

      {/* mist, soft on both edges so it never reads as a band */}
      <rect x={0} y={horizon + 60} width={1080} height={260} fill="url(#mist)" />
      <rect x={0} y={horizon + 210} width={1080} height={220} fill="url(#mist)" opacity={0.7} />
    </g>
  );
};

/** The earth, cut where the chasm is. Fills the frame to the bottom edge. */
export const Ground: React.FC<{cameraX: number; cameraY: number; groundScreen: (wx: number) => number}> = ({
  cameraX, cameraY, groundScreen,
}) => {
  const step = 10;
  let leftPath = '';
  let rightPath = '';
  let inLeft = false;
  let inRight = false;
  for (let sx = -40; sx <= 1120; sx += step) {
    const wx = cameraX + (sx - CHAR_X);
    const y = groundScreen(wx);
    if (wx <= CHASM.from) {
      leftPath += inLeft ? ` L${sx} ${y.toFixed(1)}` : ` M${sx} ${y.toFixed(1)}`;
      inLeft = true;
    } else if (wx >= CHASM.to) {
      rightPath += inRight ? ` L${sx} ${y.toFixed(1)}` : ` M${sx} ${y.toFixed(1)}`;
      inRight = true;
    }
  }

  const lx = toScreen(CHASM.from, cameraX);
  const rx = toScreen(CHASM.to, cameraX);
  const ly = groundScreen(CHASM.from);
  const ry = groundScreen(CHASM.to);

  const leftPoly = inLeft ? `${leftPath} L-40 1930 Z` : '';
  const rightPoly = inRight ? `${rightPath} L1120 1930 Z` : '';

  return (
    <g>
      <defs>
        <clipPath id="w-earth">
          <path d={`${leftPoly} ${rightPoly}`} />
        </clipPath>
        <linearGradient id="w-void" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12101E" />
          <stop offset="0.3" stopColor="#08060F" />
          <stop offset="1" stopColor="#020104" />
        </linearGradient>
      </defs>

      {/* the body of the earth: soil, strata, rocks */}
      <g clipPath="url(#w-earth)">
        <rect x={-40} y={0} width={1200} height={1930} fill={SOIL} />
        <rect x={-40} y={0} width={1200} height={1930} fill="url(#w-soilTop)" opacity={0} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const y = 1450 + i * 96 - (cameraY % 96);
          return (
            <path key={i} d={`M-40 ${y} C 200 ${y - 26}, 420 ${y + 22}, 700 ${y - 8}
              C 900 ${y - 27}, 1010 ${y + 18}, 1120 ${y - 4}`}
              fill="none" stroke={i % 2 === 0 ? '#241A3C' : '#332755'} strokeWidth={i % 2 === 0 ? 16 : 7}
              opacity={0.55} />
          );
        })}
        {Array.from({length: 16}, (_, i) => {
          const x = wrap(i * 233 + 41, 1160) - 30;
          const y = 1480 + wrap(i * 167, 420);
          const s = 8 + (i % 4) * 7;
          return <path key={i} d={`M${x} ${y} l${s} ${-s * 0.5} l${s * 0.8} ${s * 0.6} l${-s} ${s * 0.7} l${-s * 0.7} ${-s * 0.4} Z`}
            fill="#3A2D5C" opacity={0.5} />;
        })}
      </g>

      {/* the surface: a soft lit rim, never a drawn line */}
      {inLeft ? (
        <>
          <path d={leftPath} fill="none" stroke="#55437F" strokeWidth={13} strokeLinecap="round" opacity={0.16} />
          <path d={leftPath} fill="none" stroke="#6C589B" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
        </>
      ) : null}
      {inRight ? (
        <>
          <path d={rightPath} fill="none" stroke="#55437F" strokeWidth={13} strokeLinecap="round" opacity={0.16} />
          <path d={rightPath} fill="none" stroke="#6C589B" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
        </>
      ) : null}

      {/* grass: scattered clumps, spaced by noise so it never combs into a fence */}
      {Array.from({length: 96}, (_, i) => {
        if (rnd(i, 5) < 0.42) return null;
        const wx = cameraX - 360 + i * 16.5 + rnd(i, 2) * 14;
        const sx = toScreen(wx, cameraX);
        if (sx < -30 || sx > 1110) return null;
        if (wx > CHASM.from - 10 && wx < CHASM.to + 10) return null;
        const y = groundScreen(wx) + 3;
        const h = 11 + rnd(i, 3) * 30;
        const blades = 2 + Math.floor(rnd(i, 4) * 2);
        return (
          <g key={i} fill="#171029">
            {Array.from({length: blades}, (_, b) => {
              const lean = (rnd(i * 7 + b, 6) - 0.5) * h * 0.9;
              const bx = sx + (b - blades / 2) * 4;
              const bh = h * (0.6 + rnd(i * 3 + b, 8) * 0.6);
              return (
                <path key={b} d={`M${bx - 3.4} ${y} Q${bx + lean * 0.3} ${y - bh * 0.55} ${bx + lean} ${y - bh}
                  Q${bx + lean * 0.25 + 3} ${y - bh * 0.4} ${bx + 3.4} ${y} Z`} />
              );
            })}
          </g>
        );
      })}

      {/* the gap: a ravine, not a road */}
      {inLeft && inRight ? (
        <g>
          <path d={`M${lx} ${ly} L${rx} ${ry} L${(lx + rx) / 2 + 14} 1560 L${(lx + rx) / 2 - 14} 1560 Z`}
            fill="url(#w-void)" />
          <path d={`M${lx + 8} ${ly + 30} L${rx - 8} ${ry + 30} L${(lx + rx) / 2 + 8} 1520 L${(lx + rx) / 2 - 8} 1520 Z`}
            fill="#030106" opacity={0.92} />
          <path d={`M${lx + 12} ${ly + 40} L${(lx + rx) / 2 - 6} 1440`} stroke="#3A2C5C" strokeWidth={6} opacity={0.5} />
          <path d={`M${rx - 12} ${ry + 40} L${(lx + rx) / 2 + 6} 1440`} stroke="#3A2C5C" strokeWidth={6} opacity={0.5} />
          {/* inner walls, faintly catching the sky */}
          <path d={`M${lx} ${ly} L${lx - 4} 1560 L${lx - 42} 1560 L${lx - 26} ${ly + 4} Z`} fill="#171026" opacity={0.9} />
          <path d={`M${rx} ${ry} L${rx + 4} 1560 L${rx + 42} 1560 L${rx + 26} ${ry + 4} Z`} fill="#171026" opacity={0.9} />
          <path d={`M${lx - 40} ${ly + 130} l-18 90 M${rx + 44} ${ry + 160} l-16 84`}
            stroke="#241A3C" strokeWidth={5} opacity={0.7} />
          {/* fog pooling at the bottom of the ravine */}
          <ellipse cx={(lx + rx) / 2} cy={1470} rx={74} ry={44} fill="#4A3A72" opacity={0.2} />
          {/* the lips: thin slivers of turf curling over the edge */}
          <path d={`M${lx - 92} ${ly - 4} q64 -14 92 6 l0 12 q-60 10 -92 -6 z`} fill="#4A3D6C" />
          <path d={`M${lx - 92} ${ly - 4} q64 -14 92 6`} fill="none" stroke="#8A76B8"
            strokeWidth={2.2} opacity={0.55} />
          <path d={`M${rx + 92} ${ry - 4} q-64 -14 -92 6 l0 12 q60 10 92 -6 z`} fill="#413560" />
          <path d={`M${rx + 92} ${ry - 4} q-64 -14 -92 6`} fill="none" stroke="#8A76B8"
            strokeWidth={2.2} opacity={0.4} />
          {/* a few roots hanging over the void */}
          <path d={`M${lx + 6} ${ly + 14} l-3 62 M${lx + 24} ${ly + 22} l4 48
            M${rx - 8} ${ry + 16} l3 58 M${rx - 26} ${ry + 24} l-4 44`}
            stroke="#2A2040" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
        </g>
      ) : null}

      {/* a vignette so the bottom corners sink */}
      <rect x={0} y={1560} width={1080} height={360} fill="url(#w-floorFade)" />
      <defs>
        <linearGradient id="w-floorFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#08050F" stopOpacity="0" />
          <stop offset="1" stopColor="#08050F" stopOpacity="0.55" />
        </linearGradient>
      </defs>
    </g>
  );
};

/** Near-field silhouettes: a dark band cropped by the bottom edge, with blade grass. */
export const Foreground: React.FC<{cameraX: number; strength?: number}> = ({cameraX, strength = 1}) => {
  const par = cameraX * 1.25;
  const edge = (sx: number) =>
    1546 + Math.sin((sx + par) / 196) * 26 + Math.sin((sx + par) / 63) * 12 + Math.sin((sx + par) / 27) * 5;
  let path = '';
  for (let sx = -40; sx <= 1120; sx += 18) path += `${path ? ' L' : 'M'}${sx} ${edge(sx).toFixed(1)}`;
  return (
    <g opacity={strength}>
      <defs>
        <linearGradient id="w-nearGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#191227" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#0A0714" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L1120 1930 L-40 1930 Z`} fill="#0A0714" />
      <path d={`${path} L1120 1930 L-40 1930 Z`} fill="url(#w-nearGrad)" />
      {Array.from({length: 34}, (_, i) => {
        const sx = ((i * 73 + 20 - par * 0.5) % 1240) - 70;
        const y = edge(sx) + 5;
        const h = 58 + rnd(i, 3) * 150;
        const blades = 5 + Math.floor(rnd(i, 5) * 5);
        return (
          <g key={i} fill="#08050F">
            {Array.from({length: blades}, (_, b) => {
              const lean = (b - blades / 2) * (h / blades) * 0.85 + 16 + (rnd(i * 9 + b, 4) - 0.5) * 30;
              const bh = h * (0.5 + rnd(i * 5 + b, 6) * 0.7);
              const bx = sx + (b - blades / 2) * 5.5;
              return (
                <path key={b} d={`M${bx - 4} ${y} Q${bx + lean * 0.3} ${y - bh * 0.55} ${bx + lean} ${y - bh}
                  Q${bx + lean * 0.28 + 5} ${y - bh * 0.3} ${bx + 4} ${y} Z`} />
              );
            })}
          </g>
        );
      })}
      {[0, 1].map((i) => {
        const sx = i === 0 ? 760 : 150;
        return (
          <path key={i} d={`M${sx} 1610 l${30 + i * 20} ${-78 - i * 26} q${54} ${-22} ${104} ${4} l${40} ${86} z`}
            fill="#08050F" />
        );
      })}
    </g>
  );
};

export type Pose = 'walk' | 'idle' | 'air' | 'land' | 'climb';

const JACKET = '#EFE7D4';
const JACKET_DARK = '#C8BE9F';
const PANTS = '#9A87C4';
const PANTS_FAR = '#6A5B92';
const BOOT = '#2A2244';
const SKIN = '#F5F1E6';
const HAIR = '#241B3E';
const OUTLINE = '#14102A';

/**
 * Articulated hiker. Two-segment limbs driven by a phase, so the silhouette is a
 * real walk rather than a translated icon. Filled jacket + outlined limbs so the
 * layers stay legible against the night.
 */
export const Hiker: React.FC<{
  x: number;
  y: number;
  height: number;
  phase: number;
  pose?: Pose;
  lean?: number;
  squash?: number;
  blink?: boolean;
  pack?: boolean;
  /** Walk amplitude 0..1: lets him settle to a stand without snapping the pose. */
  amp?: number;
}> = ({x, y, height, phase, pose = 'walk', lean = 0, squash = 1, blink = false, pack = true, amp = 1}) => {
  const H = height;
  const t = phase * Math.PI * 2;
  const air = pose === 'air';
  const idle = pose === 'idle' || pose === 'land';

  const hipY = -H * 0.455;
  const shoulderY = -H * 0.785;
  const headR = H * 0.078;
  const headY = -H * 0.885;
  const L1 = H * 0.228;
  const L2 = H * 0.222;
  const A1 = H * 0.163;
  const A2 = H * 0.158;

  const swing = idle ? 0 : 0.38 * amp;
  const hipA = (air ? 0.52 : Math.sin(t) * swing) + (idle ? 0.07 : 0.03);
  const hipB = (air ? -0.36 : Math.sin(t + Math.PI) * swing) - (idle ? 0.07 : 0.03);
  const kneeA = air ? 0.95 : idle ? 0.1 : Math.max(0, -Math.sin(t - 0.7)) * 1.05 * amp;
  const kneeB = air ? 0.62 : idle ? 0.1 : Math.max(0, -Math.sin(t + Math.PI - 0.7)) * 1.05 * amp;
  const armA = air ? 0.72 : Math.sin(t + Math.PI) * (idle ? 0.04 : 0.3 * amp);
  const armB = air ? 0.92 : Math.sin(t) * (idle ? 0.04 : 0.3 * amp);
  const elbow = idle ? 0.14 : 0.34;

  const joint = (ox: number, oy: number, a: number, len: number) => [ox + Math.sin(a) * len, oy + Math.cos(a) * len];

  // lateral offset keeps the two legs from merging into one post at this scale
  const LAT = H * 0.032;
  const [kA0x, kAy] = joint(0, hipY, hipA, L1);
  const [fA0x, fAy] = joint(kA0x, kAy, hipA - kneeA, L2);
  const [kB0x, kBy] = joint(0, hipY, hipB, L1);
  const [fB0x, fBy] = joint(kB0x, kBy, hipB - kneeB, L2);
  const kAx = kA0x + LAT;
  const fAx = fA0x + LAT * 1.15;
  const kBx = kB0x - LAT * 0.6;
  const fBx = fB0x - LAT * 0.9;
  const [eAx, eAy] = joint(0, shoulderY + H * 0.03, armA, A1);
  const [hAx, hAy] = joint(eAx, eAy, armA + elbow, A2);
  const [eBx, eBy] = joint(0, shoulderY + H * 0.03, armB, A1);
  const [hBx, hBy] = joint(eBx, eBy, armB + elbow, A2);

  const limb = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number,
    colour: string, width: number, rim = 0) => {
    const d = `M${x0} ${y0} L${x1} ${y1} L${x2} ${y2}`;
    return (
      <g>
        <path d={d} fill="none" stroke={OUTLINE} strokeWidth={width + H * 0.014}
          strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        <path d={d} fill="none" stroke={colour} strokeWidth={width}
          strokeLinecap="round" strokeLinejoin="round" />
        {rim ? (
          <path d={d} fill="none" stroke="#CFC3F0" strokeWidth={width * 0.22}
            strokeLinecap="round" strokeLinejoin="round" opacity={rim} />
        ) : null}
      </g>
    );
  };

  const boot = (bx: number, by: number, angle: number) => (
    <g transform={`translate(${bx} ${by}) rotate(${(angle * 180) / Math.PI * 0.55})`}>
      <path d={`M${-H * 0.03} ${-H * 0.012} h${H * 0.052} q${H * 0.03} 0 ${H * 0.035} ${H * 0.022}
        l${-H * 0.004} ${H * 0.02} q${-H * 0.06} ${H * 0.006} ${-H * 0.09} ${-H * 0.002} Z`}
        fill={BOOT} stroke={OUTLINE} strokeWidth={H * 0.005} strokeLinejoin="round" />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(1 ${squash})`}>
      <ellipse cx={0} cy={4} rx={H * 0.15} ry={H * 0.024} fill="rgba(0,0,0,0.4)" />
      {/* weight: the body rises on the passing pose and sways over the planted foot */}
      <g transform={`translate(${Math.sin(t) * H * 0.008 * (idle || air ? 0 : 1)} ${-Math.abs(Math.sin(t)) * H * 0.013 * (idle || air ? 0 : 1)})`}>
      <g transform={`rotate(${lean - hipA * 6} 0 ${hipY})`}>
        {/* far limbs, one step behind */}
        {limb(-LAT * 0.5, hipY, kBx, kBy, fBx, fBy, PANTS_FAR, H * 0.06)}
        {boot(fBx, fBy, hipB - kneeB)}
        {limb(0, shoulderY + H * 0.03, eBx, eBy, hBx, hBy, JACKET_DARK, H * 0.048)}
        <circle cx={hBx} cy={hBy} r={H * 0.019} fill="#DED6C0" />

        {/* pack on his back */}
        {pack ? (
          <g>
            <path d={`M${-H * 0.05} ${shoulderY + H * 0.02} q${-H * 0.15} ${H * 0.02} ${-H * 0.163} ${H * 0.17}
              q${-H * 0.01} ${H * 0.12} ${H * 0.05} ${H * 0.14} l${H * 0.115} 0
              q${H * 0.03} ${-H * 0.16} ${H * 0.002} ${-H * 0.31} Z`}
              fill="#3B2A5C" stroke="#4C3A72" strokeWidth={2.5} />
            <path d={`M${-H * 0.185} ${shoulderY + H * 0.13} l${H * 0.11} 0`} stroke="#5A4784"
              strokeWidth={H * 0.012} strokeLinecap="round" />
          </g>
        ) : null}

        {/* torso: a jacket with real shoulders and a hem */}
        <path d={`M${-H * 0.152} ${shoulderY} Q${-H * 0.17} ${shoulderY + H * 0.12} ${-H * 0.118} ${hipY - H * 0.012}
          L${H * 0.118} ${hipY - H * 0.012} Q${H * 0.17} ${shoulderY + H * 0.12} ${H * 0.152} ${shoulderY}
          Q${H * 0.08} ${shoulderY - H * 0.045} 0 ${shoulderY - H * 0.045}
          Q${-H * 0.08} ${shoulderY - H * 0.045} ${-H * 0.152} ${shoulderY} Z`}
          fill={JACKET} stroke={OUTLINE} strokeWidth={H * 0.014} strokeLinejoin="round" />
        <path d={`M${-H * 0.06} ${shoulderY + H * 0.03} L${-H * 0.06} ${hipY + H * 0.01}`}
          stroke={JACKET_DARK} strokeWidth={H * 0.01} opacity={0.8} />
        <path d={`M${H * 0.13} ${shoulderY + H * 0.06} L${H * 0.02} ${shoulderY + H * 0.1}`}
          stroke={JACKET_DARK} strokeWidth={H * 0.012} opacity={0.55} />
        <path d={`M${-H * 0.118} ${hipY - H * 0.012} L${H * 0.118} ${hipY - H * 0.012}`}
          stroke={OUTLINE} strokeWidth={H * 0.014} opacity={0.5} />
        <path d={`M${-H * 0.045} ${hipY - H * 0.02} Q0 ${hipY + H * 0.03} ${H * 0.045} ${hipY - H * 0.02}
          L${H * 0.06} ${hipY + H * 0.04} Q0 ${hipY + H * 0.075} ${-H * 0.06} ${hipY + H * 0.04} Z`}
          fill={PANTS} stroke={OUTLINE} strokeWidth={H * 0.012} strokeLinejoin="round" />

        {/* near limbs */}
        {limb(LAT * 0.5, hipY, kAx, kAy, fAx, fAy, PANTS, H * 0.066, 0.34)}
        {boot(fAx, fAy, hipA - kneeA)}
        {limb(0, shoulderY + H * 0.03, eAx, eAy, hAx, hAy, JACKET, H * 0.05)}
        <circle cx={hAx} cy={hAy} r={H * 0.021} fill={SKIN} />

        {/* neck + head with a beanie */}
        <path d={`M${-H * 0.035} ${shoulderY - H * 0.03} L${-H * 0.035} ${headY + headR * 0.7}
          L${H * 0.035} ${headY + headR * 0.7} L${H * 0.035} ${shoulderY - H * 0.03} Z`} fill="#DED6C0" />
        <circle cx={H * 0.008} cy={headY} r={headR} fill={SKIN} stroke={OUTLINE} strokeWidth={H * 0.012} />
        <path d={`M${H * 0.008 - headR * 1.02} ${headY - headR * 0.08}
          Q${H * 0.008 - headR * 0.95} ${headY - headR * 1.18} ${H * 0.008 + headR * 0.9} ${headY - headR * 0.62}
          Q${H * 0.008 + headR * 1.04} ${headY - headR * 0.2} ${H * 0.008 + headR * 1.0} ${headY - headR * 0.12}
          L${H * 0.008 - headR * 1.02} ${headY - headR * 0.08} Z`} fill={HAIR} />
        <path d={`M${H * 0.008 - headR * 1.04} ${headY - headR * 0.06} l${headR * 2.06} 0`}
          stroke="#3A2C55" strokeWidth={headR * 0.17} strokeLinecap="round" />
        <g fill={HAIR}>
          {blink ? (
            <>
              <rect x={headR * 0.12} y={headY + headR * 0.1} width={headR * 0.34} height={2.4} rx={1.2} />
              <rect x={headR * 0.66} y={headY + headR * 0.1} width={headR * 0.34} height={2.4} rx={1.2} />
            </>
          ) : (
            <>
              <circle cx={headR * 0.29} cy={headY + headR * 0.12} r={2.6} />
              <circle cx={headR * 0.83} cy={headY + headR * 0.12} r={2.6} />
            </>
          )}
        </g>
      </g>
      </g>
    </g>
  );
};
