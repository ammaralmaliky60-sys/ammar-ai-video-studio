import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';

// «صدى الرثاء» — photographic remembrance. Only the crop, camera transform
// and a subtle grade move; the photograph itself is untouched.

// Source: 83145.jpg (736 × 458). Output 1080 × 1920 (9:16).
const SRC_W = 736;
const SRC_H = 458;
const OUT_W = 1080;
const OUT_H = 1920;
const ASPECT = OUT_W / OUT_H;
// 83145_x4.jpg is the same photo upscaled 4× once with Lanczos (+ very light
// unsharp) so the browser never has to magnify the 736 px original itself.
const UP = 4;

// Crop windows in source pixels (centre x, centre y, height). Width = height × 9/16.
// Tight: anchored on the eyes of the man in the foreground (eyes ≈ x128, y148),
// eyes placed ~42% down the frame.
const TIGHT = {cx: 136, cy: 150 - 0.42 * 240 + 120, h: 240};
// Wide: widest 9:16 window the source allows (almost full height),
// framing his face, hands and shoulder. Stays inside the image edges.
const WIDE = {cx: 165, cy: 229, h: 452};

// Timeline (30 fps)
const MOVE_START = 45;
const MOVE_END = 210; // still hold from here to frame 299
// Clearest vocal emphasis in frames 45–209 of the excerpt: the voiced,
// sustained attack at ~5.73 s (frame 172). The move's peak velocity
// (S-curve inflection) sits exactly here.
const EMPHASIS = 172;

// One continuous C1 S-curve: sine ease-in to EMPHASIS, sine ease-out to MOVE_END,
// with matched velocity at the inflection.
const progress = (f: number): number => {
  if (f <= MOVE_START) return 0;
  if (f >= MOVE_END) return 1;
  const t1 = EMPHASIS - MOVE_START;
  const t2 = MOVE_END - EMPHASIS;
  const m = t1 / (t1 + t2);
  if (f <= EMPHASIS) {
    const u = (f - MOVE_START) / t1;
    return m * (1 - Math.cos((Math.PI / 2) * u));
  }
  const v = (f - EMPHASIS) / t2;
  return m + (1 - m) * Math.sin((Math.PI / 2) * v);
};

const clampWindow = (cx: number, cy: number, h: number) => {
  const w = h * ASPECT;
  const x = Math.min(Math.max(cx - w / 2, 0), SRC_W - w);
  const y = Math.min(Math.max(cy - h / 2, 0), SRC_H - h);
  return {x, y, w, h};
};

export const SadaaAlrithaa: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame);

  // Zoom interpolated in log space so the pull-back reads as constant optical speed.
  const h = Math.exp(Math.log(TIGHT.h) + (Math.log(WIDE.h) - Math.log(TIGHT.h)) * p);
  const cx = TIGHT.cx + (WIDE.cx - TIGHT.cx) * p;
  const cy = TIGHT.cy + (WIDE.cy - TIGHT.cy) * p;
  const win = clampWindow(cx, cy, h);
  const scale = OUT_H / (win.h * UP);

  // Subtle grade: warm midtones, controlled contrast, shadows preserved.
  // Warmth settles in very gently across the piece.
  const warm = 0.06 + 0.04 * Math.min(frame / 299, 1);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: `contrast(1.04) saturate(0.96) sepia(${warm.toFixed(4)})`}}>
        <Img
          src={staticFile('83145_x4.jpg')}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SRC_W * UP,
            height: SRC_H * UP,
            transformOrigin: '0 0',
            transform: `scale(${scale}) translate(${-win.x * UP}px, ${-win.y * UP}px)`,
            imageRendering: 'auto',
          }}
        />
        {/* Warm soft-light wash: lifts midtone warmth without touching blacks. */}
        <AbsoluteFill style={{backgroundColor: 'rgb(255,170,90)', mixBlendMode: 'soft-light', opacity: 0.16}} />
      </AbsoluteFill>
      {/* Excerpt 09:25.967–09:35.967, pre-trimmed sample-accurately, aligned to frame 0. */}
      <Audio src={staticFile('excerpt.wav')} />
    </AbsoluteFill>
  );
};
