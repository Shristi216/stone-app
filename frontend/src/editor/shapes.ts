import type { CounterDesign, Shape } from '../api';

const NONE = { lengthA: 0, lengthB: 0, lengthC: 0, depthA: 0, depthB: 0, depthC: 0 };

// Starting sizes in inches. 25.5 is a usual kitchen counter depth.
export const DEFAULTS: Record<Shape, Omit<CounterDesign, 'material'>> = {
  Rectangle: { ...NONE, shape: 'Rectangle', lengthA: 96, depthA: 25.5 },
  L: { ...NONE, shape: 'L', lengthA: 96, depthA: 25.5, lengthB: 72, depthB: 25.5 },
  U: { ...NONE, shape: 'U', lengthA: 120, depthA: 25.5, lengthB: 84, depthB: 25.5, lengthC: 84, depthC: 25.5 },
};
