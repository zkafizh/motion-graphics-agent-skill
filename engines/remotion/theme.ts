/**
 * Episode 03 design system: "Rekap 2026", a year-in-review report card.
 *
 * One world for the whole reel: near-black plum paper, a lime marker pen, coral
 * for the things that hurt, and a single heavy display face. v2 pushes the
 * artwork down the full safe band (300-1216) instead of one small card.
 */

export const palette = {
  ink: '#0F0B19',
  ink2: '#150F24',
  surface: '#1B1430',
  surface2: '#241B3E',
  line: 'rgba(183, 168, 232, 0.24)',
  lineStrong: 'rgba(183, 168, 232, 0.45)',
  cream: '#F5F1E6',
  creamDim: 'rgba(245, 241, 230, 0.62)',
  lime: '#D9FF3F',
  limeDeep: '#A8C616',
  coral: '#FF6E5E',
  mint: '#74E7C6',
  lilac: '#B7A8E8',
  plum: '#3B2A5C',
  warm: '#FFC98F',
  ember: '#3A1B22',
} as const;

/**
 * Safe layout, v4. The ART layer is the whole frame (0-1920): ground, environment
 * and foreground run to the bottom edge. Only text and subjects respect the
 * interface band: header 100-220, essential content 250-1380, captions 1396-1556.
 */
export const layout = {
  width: 1080,
  height: 1920,
  pad: 88,
  contentW: 904,
  topBar: 132,
  headlineTop: 186,
  stageTop: 0,
  stageW: 1080,
  stageH: 1920,
  captionTop: 1396,
  captionW: 900,
  safeBottom: 1556,
} as const;

export const fonts = {
  display: '"Rekap Display", "Inter Reel", sans-serif',
  ui: '"Inter Reel", "Rekap Display", sans-serif',
} as const;

/** Numbers never jump when they count. */
export const tabular = {fontVariantNumeric: 'tabular-nums'} as const;

/**
 * On-screen numbers. They are illustrative, not measurements: every scene that
 * shows one labels it, because inventing statistics is worse than being funny.
 */
export const tally = {
  besok: '1.204',
  ilustrasi: 'ANGKA ILUSTRASI',
} as const;
