/**
 * The timing contract. In a narrated film this file is GENERATED from the
 * voice-over (see references/voiceover-sync.md). This demo has no voice-over,
 * so the cues are hand-timed — the shape is what matters, not the words.
 */
export type Word = {text: string; startMs: number; endMs: number};
export type Cue = {startMs: number; endMs: number; text: string; words: Word[]};
export type Scene = {
  id: number;
  headline: string;
  kicker: string;
  startFrame: number;
  frames: number;
  voiceEndFrame: number;
  captionTiming: string;
  cues: Cue[];
  beats: Record<string, number>;
};

const cue = (from: number, to: number, words: string[]): Cue => {
  const step = (to - from) / words.length;
  return {
    startMs: from,
    endMs: to,
    text: words.join(' '),
    words: words.map((text, i) => ({text, startMs: Math.round(from + i * step), endMs: Math.round(from + (i + 1) * step)})),
  };
};

export const scenes: Scene[] = [
  {
    id: 1,
    kicker: 'A DEMO REEL',
    headline: 'HELLO REEL',
    startFrame: 0,
    frames: 60,
    voiceEndFrame: 58,
    captionTiming: 'word-boundary',
    beats: {title: 12, sub: 34},
    cues: [cue(300, 1700, ['Everything', 'starts', 'as', 'a', 'frame.'])],
  },
  {
    id: 2,
    kicker: 'ONE TAKE',
    headline: 'WALK',
    startFrame: 60,
    frames: 60,
    voiceEndFrame: 118,
    captionTiming: 'word-boundary',
    beats: {step: 18},
    cues: [cue(2100, 3550, ['Then', 'the', 'world', 'moves', 'under', 'it.'])],
  },
  {
    id: 3,
    kicker: 'THE POINT',
    headline: 'ONE WORD',
    startFrame: 120,
    frames: 60,
    voiceEndFrame: 178,
    captionTiming: 'word-boundary',
    beats: {end: 18},
    cues: [cue(3950, 5400, ['Make', 'one', 'that', 'holds.'])],
  },
];

export const totalFrames = 180;
export const fps = 30;
