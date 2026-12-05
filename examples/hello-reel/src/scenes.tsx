/**
 * Three beats that exercise the whole system with almost no code:
 * full-bleed background, layered parallax, a character, kinetic type.
 */
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Scene} from './timeline';
import {easeOut, ramp} from './motion';
import {fonts, palette} from './theme';
import {Canvas, Kicker, Note} from './prims';
import {CHAR_X, Foreground, Ground, Hiker, Scenery, groundAt} from './world';

/** Soft full-canvas wash used by all three beats so the film stays one world. */
const Wash: React.FC<{id: string; top: string; bottom: string; glow?: string}> = ({id, top, bottom, glow = palette.warm}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
      <radialGradient id={`${id}-r`} cx="0.5" cy="0.42" r="0.6">
        <stop offset="0%" stopColor={glow} stopOpacity={0.22} />
        <stop offset="100%" stopColor={glow} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}-g)`} />
    <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}-r)`} />
  </g>
);

/* ---------------------------------------------------------------- 01 */
export const Art1: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const slam = spring({frame: frame - 8, fps, config: {damping: 200, mass: 1}, durationInFrames: 26});
  const sub = ramp(frame, scene.beats.sub, scene.beats.sub + 14);

  return (
    <Canvas>
      <Wash id="s1" top="#0B1219" bottom="#16232C" glow={palette.mint} />
      {/* moon and its halo */}
      <defs>
        <radialGradient id="s1-moon">
          <stop offset="0%" stopColor={palette.cream} stopOpacity={0.34} />
          <stop offset="55%" stopColor={palette.cream} stopOpacity={0.08} />
          <stop offset="100%" stopColor={palette.cream} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={812} cy={560} r={230} fill="url(#s1-moon)" />
      <circle cx={812} cy={560} r={86} fill={palette.cream} opacity={0.92} />
      {/* horizon: the same ridge language as the walk beat */}
      <path d="M0 1400 C 220 1340, 420 1390, 640 1360 C 840 1334, 980 1360, 1080 1346 L1080 1920 L0 1920 Z"
        fill="#0B1219" />
      <path d="M0 1400 C 220 1340, 420 1390, 640 1360 C 840 1334, 980 1360, 1080 1346"
        fill="none" stroke={palette.mint} strokeWidth={3} opacity={0.35} />

      {/* foreground light at the bottom edge: nothing may be empty */}
      <defs>
        <linearGradient id="s1-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6FD3C0" stopOpacity={0} />
          <stop offset="100%" stopColor="#6FD3C0" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      <rect x={0} y={1500} width={1080} height={420} fill="url(#s1-floor)" />
      <g fill="#16232C">
        {Array.from({length: 16}, (_, i) => {
          const x = i * 72 - 20;
          const h = 70 + ((i * 37) % 90);
          return <path key={i} d={`M${x - 9} 1920 q6 ${-h * 0.6} ${12 + ((i * 17) % 20)} ${-h} q4 ${h * 0.5} ${9} ${h} Z`} />;
        })}
      </g>
      <Kicker x={88} y={212}>A DEMO REEL</Kicker>
      <clipPath id="s1-clip"><rect x={60} y={300} width={980} height={200} /></clipPath>
      <text x={84} y={470} fill={palette.cream} fontFamily={fonts.display} fontSize={170}
        letterSpacing={-6} clipPath="url(#s1-clip)" transform={`translate(0 ${(1 - slam) * 200})`}>
        HELLO,
      </text>
      <text x={84} y={650} fill={palette.lime} fontFamily={fonts.display} fontSize={170}
        letterSpacing={-6} opacity={slam}>REEL.</text>
      <Note x={88} y={760} size={34} opacity={sub} color={palette.creamDim}>
        full canvas · one world · cut on the beat
      </Note>
    </Canvas>
  );
};

/* ---------------------------------------------------------------- 02 */
export const Art2: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const cameraX = 120 + frame * 6.2;
  const worldX = cameraX;
  const cameraY = groundAt(worldX) - 1240;
  const ground = (wx: number) => groundAt(wx) - cameraY;
  const horizon = 660 + (groundAt(120) - 1240 - cameraY);

  return (
    <Canvas>
      <Scenery cameraX={cameraX} cameraY={cameraY} horizon={horizon} />
      <Ground cameraX={cameraX} cameraY={cameraY} groundScreen={ground} />
      <Foreground cameraX={cameraX} strength={0.9} />
      <Hiker x={CHAR_X} y={ground(worldX)} height={560} phase={(worldX - 120) / 240}
        pose="walk" lean={4} blink={frame % 97 < 5} amp={1} />
      <defs>
        <linearGradient id="s2-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6FD3C0" stopOpacity={0} />
          <stop offset="100%" stopColor="#6FD3C0" stopOpacity={0.34} />
        </linearGradient>
      </defs>
      <rect x={0} y={1620} width={1080} height={300} fill="url(#s2-floor)" />
      <g stroke="#6FD3C0" strokeWidth={3} opacity={0.35} strokeLinecap="round">
        <path d="M120 1880 l-18 -46" /><path d="M470 1900 l14 -52" /><path d="M840 1876 l20 -44" />
      </g>
      <Kicker x={90} y={212}>ONE TAKE</Kicker>
      <text x={84} y={470} fill={palette.cream} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5}>THE WORLD</text>
      <text x={84} y={630} fill={palette.cream} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5}>MOVES.</text>
      <Note x={90} y={1352} size={27} color={palette.creamDim}>
        the camera is a place, not a card
      </Note>
    </Canvas>
  );
};

/* ---------------------------------------------------------------- 03 */
export const Art3: React.FC<{scene: Scene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const end = spring({frame: frame - 10, fps, config: {damping: 190, mass: 0.85}, durationInFrames: 26});

  return (
    <Canvas>
      <defs>
        <linearGradient id="s3-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.plum} />
          <stop offset="62%" stopColor={palette.warm} stopOpacity={0.55} />
          <stop offset="100%" stopColor={palette.ink} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#s3-sky)" />
      <circle cx={540} cy={1100} r={300} fill={palette.warm} opacity={0.28} />
      <circle cx={540} cy={1100} r={120} fill={palette.cream} opacity={0.9} />
      <path d="M0 1300 C 260 1240, 520 1300, 780 1270 C 920 1254, 1010 1270, 1080 1262 L1080 1920 L0 1920 Z"
        fill={palette.ink} />
      {/* near field: grass and a lit rim, cropped by the bottom edge */}
      <path d="M0 1300 C 260 1240, 520 1300, 780 1270 C 920 1254, 1010 1270, 1080 1262"
        fill="none" stroke={palette.warm} strokeWidth={3} opacity={0.5} />
      <defs>
        <linearGradient id="s3-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.warm} stopOpacity={0} />
          <stop offset="100%" stopColor={palette.warm} stopOpacity={0.16} />
        </linearGradient>
      </defs>
      <g fill="#0B1219">
        {Array.from({length: 18}, (_, i) => {
          const x = i * 64 - 20;
          const h = 90 + ((i * 53) % 120);
          return (
            <path key={i} d={`M${x - 10} 1920 Q${x + 4} ${1920 - h * 0.55} ${x + 14 + ((i * 23) % 26)} ${1920 - h}
              Q${x + 8} ${1920 - h * 0.4} ${x + 10} 1920 Z`} />
          );
        })}
      </g>
      <rect x={0} y={1600} width={1080} height={320} fill="url(#s3-floor)" />
      <Kicker x={88} y={212}>THE POINT</Kicker>
      <text x={84} y={470} fill={palette.cream} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5}>MAKE</text>
      <text x={84} y={640} fill={palette.lime} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5} opacity={end}>ONE</text>
      <text x={84} y={810} fill={palette.cream} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5} opacity={end}>THAT</text>
      <text x={84} y={980} fill={palette.cream} fontFamily={fonts.display} fontSize={150}
        letterSpacing={-5} opacity={end}>HOLDS.</text>
    </Canvas>
  );
};
