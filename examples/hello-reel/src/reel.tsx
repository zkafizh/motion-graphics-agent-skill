/**
 * The demo composition: three beats, one world, full canvas.
 * It uses the same chrome and primitives as the reference project, with a
 * different palette, a different story and no voice-over.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {CaptionTrack, CutShutter, TopBar} from './chrome';
import {Scene, scenes} from './timeline';
import {fonts, layout, palette} from './theme';
import {Art1, Art2, Art3} from './scenes';

const ART: Record<number, React.FC<{scene: Scene}>> = {1: Art1, 2: Art2, 3: Art3};

const Layer: React.FC<{scene: Scene; total: number}> = ({scene, total}) => {
  const Art = ART[scene.id];
  return (
    <AbsoluteFill>
      <Art scene={scene} />
      <CutShutter scene={scene} />
      <TopBar scene={scene} total={total} brand="HELLO REEL" />
      <CaptionTrack cues={scene.cues} offsetMs={(scene.startFrame * 1000) / 30} />
    </AbsoluteFill>
  );
};

export const HelloReel: React.FC = () => (
  <AbsoluteFill style={{background: palette.ink, color: palette.cream, fontFamily: fonts.ui, overflow: 'hidden'}}>
    <Audio src={staticFile('bed.wav')} />
    {scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.frames} name={scene.headline}>
        <Layer scene={scene} total={scenes.length} />
      </Sequence>
    ))}
    <AbsoluteFill style={{height: layout.height, width: layout.width}} />
  </AbsoluteFill>
);
