import React from 'react';
import {Composition} from 'remotion';
import {HelloReel} from './reel';
import {fps, totalFrames} from './timeline';

export const Root: React.FC = () => (
  <Composition
    id="HelloReel"
    component={HelloReel}
    durationInFrames={totalFrames}
    fps={fps}
    width={1080}
    height={1920}
  />
);
