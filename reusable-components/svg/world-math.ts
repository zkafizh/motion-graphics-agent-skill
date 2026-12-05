/**
 * Engine-neutral world maths.
 *
 * Everything here is a pure function of integers and numbers: no React, no
 * engine, no theme. Copy into any renderer.
 */

/** Deterministic 0..1 noise. Never use Math.random in a frame-driven renderer. */
export const rnd = (i: number, salt = 1): number => {
  const v = Math.sin(i * 127.1 * salt + 311.7 * salt) * 43758.5453;
  return v - Math.floor(v);
};

export const wrap = (v: number, period: number): number => ((v % period) + period) % period;

/**
 * A seamless ridge line as an SVG path `d` string.
 *
 * The silhouette is periodic in world x, so the camera can pan forever and the
 * shape never jumps at the wrap.
 *
 * @param par     parallax multiplier (0.1 far, 0.3 mid, 0.5 near)
 * @param period  world-x period of the silhouette, in px
 * @param amp     height of the ridge, in px
 * @param base    baseline y on screen
 * @param cameraX camera position in world units
 */
export const ridge = (
  par: number,
  period: number,
  amp: number,
  base: number,
  cameraX: number,
): string => {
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

export type Point = [number, number];

/**
 * Build a terrain height function from control points.
 * Points must be sorted by x; interpolation is smoothstep, so the profile has no
 * visible corners and the camera can follow it without shaking.
 */
export const makeGround = (points: Point[]): ((wx: number) => number) => {
  const first = points[0];
  const last = points[points.length - 1];
  return (wx: number) => {
    if (wx <= first[0]) return first[1];
    if (wx >= last[0]) return last[1];
    for (let i = 0; i < points.length - 1; i += 1) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      if (wx >= x0 && wx <= x1) {
        const t = (wx - x0) / (x1 - x0);
        return y0 + (y1 - y0) * (t * t * (3 - 2 * t));
      }
    }
    return last[1];
  };
};
