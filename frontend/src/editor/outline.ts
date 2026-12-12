import type { CornerStyle, CounterDesign, Point } from '../api';

export type SideKind = 'wall' | 'finished' | 'backsplash';

export const SIDE_NAMES: Record<SideKind, string> = {
  wall: 'Against wall',
  finished: 'Finished edge',
  backsplash: 'Backsplash',
};

export function sideKind(design: CounterDesign, i: number): SideKind {
  if (design.finishedEdges.includes(i)) return 'finished';
  return design.backsplashEdges.includes(i) ? 'backsplash' : 'wall';
}

// Each click moves a side on: wall, then finished edge, then backsplash.
export function nextSide(design: CounterDesign, i: number): CounterDesign {
  const kind = sideKind(design, i);
  const finished = design.finishedEdges.filter((side) => side !== i);
  const backsplash = design.backsplashEdges.filter((side) => side !== i);
  if (kind === 'wall') finished.push(i);
  if (kind === 'finished') backsplash.push(i);
  return { ...design, finishedEdges: finished, backsplashEdges: backsplash };
}

export const cornerStyle = (design: CounterDesign, i: number) => design.corners.find((c) => c.index === i)?.style;

export function nextCorner(design: CounterDesign, i: number): CounterDesign {
  const style = cornerStyle(design, i);
  const next: CornerStyle | undefined = !style ? 'Rounded' : style === 'Rounded' ? 'Clipped' : undefined;
  const others = design.corners.filter((c) => c.index !== i);
  return { ...design, corners: next ? [...others, { index: i, style: next }] : others };
}

// Only corners that stick out can be shaped.
export function isOutsideCorner(p: Point[], i: number) {
  const before = p[(i + p.length - 1) % p.length];
  const here = p[i];
  const after = p[(i + 1) % p.length];
  return (here.x - before.x) * (after.y - here.y) - (here.y - before.y) * (after.x - here.x) > 0;
}

// The point a short distance from one corner towards another.
export function towards(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + ((to.x - from.x) / length) * distance, y: from.y + ((to.y - from.y) / length) * distance };
}
