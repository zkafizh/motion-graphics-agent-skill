/**
 * Demo palette — deliberately NOT the palette of the reference reel.
 * Swap this file, keep everything else: that is the point of the split.
 */
export const palette = {
  ink: '#0A0F14',
  ink2: '#101820',
  surface: '#16232C',
  surface2: '#1E303B',
  line: 'rgba(147, 197, 214, 0.24)',
  lineStrong: 'rgba(147, 197, 214, 0.45)',
  cream: '#F2EFE4',
  creamDim: 'rgba(242, 239, 228, 0.62)',
  lime: '#F2C14E',
  limeDeep: '#C99A2E',
  coral: '#E8735A',
  mint: '#6FD3C0',
  lilac: '#8FB8C9',
  plum: '#1E4C5C',
  warm: '#F2B36A',
  ember: '#2C1A18',
} as const;

export const layout = {
  width: 1080,
  height: 1920,
  pad: 88,
  contentW: 904,
  topBar: 132,
  stageTop: 0,
  stageW: 1080,
  stageH: 1920,
  captionTop: 1396,
  captionW: 900,
  safeBottom: 1556,
} as const;

export const fonts = {
  display: 'Impact, "Arial Black", sans-serif',
  ui: '"Segoe UI", Arial, sans-serif',
} as const;

export const tabular = {fontVariantNumeric: 'tabular-nums'} as const;
