import { create } from 'canvas-confetti';

// The same three bursts as the Execution Lab's registration confirmation, in this brand's greens
// (no orange: that marks calls to action only).
const COLOURS = ['--leaf', '--leaf-deep', '--forest', '--sage'];
const BURSTS = [
  { particleCount: 90, spread: 70, origin: { x: 0.5, y: 0.3 } },
  { particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } },
  { particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } },
];

// Nothing is thrown for someone who has asked for less motion.
export function throwConfetti() {
  const tokens = getComputedStyle(document.documentElement);
  const colors = COLOURS.map((name) => tokens.getPropertyValue(name).trim());
  const confetti = create(undefined, { resize: true, useWorker: false, disableForReducedMotion: true });
  BURSTS.forEach((burst) => confetti({ ...burst, colors, zIndex: 1000 }));
}
