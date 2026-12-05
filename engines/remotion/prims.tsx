/**
 * Canvas for every scene. It is the whole vertical frame (1080 x 1920), so art can
 * bleed to the bottom edge instead of stopping at the old 1130-tall art band.
 * Legacy scenes still draw in the y=250 band: the Stage offsets them.
 */
import React from 'react';
import {fonts, palette} from './theme';

export const CANVAS = {w: 1080, h: 1920} as const;
export const LEFT = 88;
export const RIGHT = 992;

export const Canvas: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={CANVAS.w} height={CANVAS.h} viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
    style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

export const Kicker: React.FC<{
  x: number; y: number; children: React.ReactNode; color?: string; size?: number;
  anchor?: 'start' | 'middle' | 'end'; opacity?: number;
}> = ({x, y, children, color = palette.lilac, size = 23, anchor = 'start', opacity = 1}) => (
  <text x={x} y={y} fill={color} fontFamily={fonts.ui} fontSize={size} fontWeight={800}
    letterSpacing={2.8} textAnchor={anchor} opacity={opacity} style={{textTransform: 'uppercase'}}>
    {children}
  </text>
);

export const Note: React.FC<{
  x: number; y: number; children: React.ReactNode; color?: string; size?: number;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; opacity?: number;
}> = ({x, y, children, color = palette.creamDim, size = 26, anchor = 'start', weight = 600, opacity = 1}) => (
  <text x={x} y={y} fill={color} fontFamily={fonts.ui} fontSize={size} fontWeight={weight}
    textAnchor={anchor} letterSpacing={0.2} opacity={opacity}>{children}</text>
);

export const Rule: React.FC<{x1: number; y: number; x2: number; progress: number; color?: string; width?: number}> = ({
  x1, y, x2, progress, color = palette.line, width = 2,
}) => (
  <line x1={x1} y1={y} x2={x1 + (x2 - x1) * progress} y2={y} stroke={color}
    strokeWidth={width} strokeLinecap="round" />
);

export const Check: React.FC<{
  x: number; y: number; size?: number; progress: number; color?: string; width?: number;
}> = ({x, y, size = 26, progress, color = palette.lime, width = 5}) => (
  <path d={`M${x} ${y + size * 0.55} L${x + size * 0.38} ${y + size * 0.92} L${x + size} ${y - size * 0.1}`}
    fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
);

export const Dots: React.FC<{x: number; y: number; count: number; pitch?: number; r?: number; color?: string}> = ({
  x, y, count, pitch = 12, r = 2.4, color = palette.lineStrong,
}) => (
  <g>
    {Array.from({length: count}, (_, index) => (
      <circle key={index} cx={x + index * pitch} cy={y} r={r} fill={color} />
    ))}
  </g>
);

/** Heavy display type revealed upwards from behind a mask. */
export const Slam: React.FC<{
  x: number; y: number; text: string; size: number; reveal: number;
  color?: string; letter?: number; anchor?: 'start' | 'middle' | 'end';
}> = ({x, y, text, size, reveal, color = palette.cream, letter = -3, anchor = 'start'}) => {
  const id = `slam-${text.replace(/\W/g, '')}-${Math.round(x)}-${Math.round(y)}-${Math.round(size)}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x - 60} y={y - size * 1.05} width={size * (text.length + 1.2)} height={size * 1.34} />
      </clipPath>
      <text x={x} y={y + (1 - reveal) * size * 1.02} fill={color} fontFamily={fonts.display}
        fontSize={size} letterSpacing={letter} textAnchor={anchor} clipPath={`url(#${id})`}>
        {text}
      </text>
    </g>
  );
};
