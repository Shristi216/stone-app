import type { CounterDesign, Shape } from '../api';

const NONE = { lengthA: 0, lengthB: 0, lengthC: 0, depthA: 0, depthB: 0, depthC: 0 };

type Size = Pick<CounterDesign, keyof typeof NONE | 'shape' | 'finishedEdges'>;

// Starting sizes in inches. 25.5 is a usual kitchen counter depth.
// The front sides start as finished edges; the others sit against a wall.
export const DEFAULTS: Record<Shape, Size> = {
  Rectangle: { ...NONE, shape: 'Rectangle', lengthA: 96, depthA: 25.5, finishedEdges: [2] },
  L: { ...NONE, shape: 'L', lengthA: 96, depthA: 25.5, lengthB: 72, depthB: 25.5, finishedEdges: [2, 3] },
  U: { ...NONE, shape: 'U', lengthA: 120, depthA: 25.5, lengthB: 84, depthB: 25.5, lengthC: 84, depthC: 25.5, finishedEdges: [3, 4, 5] },
};

export const MATERIALS = ['Granite', 'Quartz', 'Marble'];
export const EDGE_PROFILES = ['Eased', 'Bevel', 'Bullnose', 'Ogee'];
