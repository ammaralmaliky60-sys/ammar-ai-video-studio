import React from 'react';
import {Composition} from 'remotion';
import {SadaaAlrithaa} from './SadaaAlrithaa';

export const Root: React.FC = () => (
  <Composition
    id="SadaaAlrithaa"
    component={SadaaAlrithaa}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
  />
);
