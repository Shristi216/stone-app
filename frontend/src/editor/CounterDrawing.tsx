import { type KeyboardEvent, useState } from 'react';
import type { CounterDesign, Dimension, Point } from '../api';
import { cornerStyle, isOutsideCorner, nextCorner, nextSide, SIDE_NAMES, sideKind, towards } from './outline';

interface Label { field: Dimension; name: string; x: number; y: number }

// Where each size box sits, using the corners of the drawn shape.
function labels(shape: CounterDesign['shape'], p: Point[], gap: number): Label[] {
  const width = p[1].x;
  const top: Label = { field: 'lengthA', name: 'A', x: width / 2, y: -gap };

  if (shape === 'Rectangle')
    return [top, { field: 'depthA', name: 'Depth', x: width + gap, y: p[2].y / 2 }];

  if (shape === 'L') {
    const [, , end, inner, legEnd] = p;
    return [
      top,
      { field: 'depthA', name: 'A depth', x: width + gap, y: end.y / 2 },
      { field: 'lengthB', name: 'B', x: -gap, y: legEnd.y / 2 },
      { field: 'depthB', name: 'B depth', x: inner.x / 2, y: legEnd.y + gap },
    ];
  }

  const [, , rightEnd, rightInnerEnd, rightInner, leftInner, leftEnd] = p;
  return [
    top,
    { field: 'depthA', name: 'A depth', x: (leftInner.x + rightInner.x) / 2, y: leftInner.y + gap },
    { field: 'lengthB', name: 'B', x: -gap, y: leftEnd.y / 2 },
    { field: 'depthB', name: 'B depth', x: leftInner.x / 2, y: leftEnd.y + gap },
    { field: 'lengthC', name: 'C', x: width + gap, y: rightEnd.y / 2 },
    { field: 'depthC', name: 'C depth', x: (width + rightInnerEnd.x) / 2, y: rightEnd.y + gap },
  ];
}

function SizeInput({ name, value, onChange }: { name: string; value: number; onChange: (value: number) => void }) {
  // Keep the typed text so the box can be empty while the user is typing.
  const [text, setText] = useState(String(value));

  return (
    <>
      <span>{name} (in)</span>
      <input
        type="number"
        min="1"
        step="0.25"
        aria-label={`${name} in inches`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (e.target.value !== '') onChange(Number(e.target.value));
        }}
      />
    </>
  );
}

// Lets a part of the drawing work like a button, with the mouse or the keyboard.
function clickable(label: string, onClick: () => void) {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onClick();
    },
  };
}

interface Props {
  design: CounterDesign;
  outline: Point[];
  onResize: (field: Dimension, value: number) => void;
  onChange: (design: CounterDesign) => void;
}

export function CounterDrawing({ design, outline, onResize, onChange }: Props) {
  const width = Math.max(...outline.map((p) => p.x));
  const height = Math.max(...outline.map((p) => p.y));
  const pad = Math.max(width, height) * 0.28;
  const box = { x: -pad, y: -pad, w: width + pad * 2, h: height + pad * 2 };

  // Each corner is cut back a little along both of its sides when it is rounded or clipped.
  const radius = Math.max(width, height) * 0.045;
  const corners = outline.map((here, i) => {
    const style = cornerStyle(design, i);
    const before = outline[(i + outline.length - 1) % outline.length];
    const after = outline[(i + 1) % outline.length];
    const start = style ? towards(here, before, radius) : here;
    const end = style ? towards(here, after, radius) : here;
    return { here, style, start, end };
  });
  const xy = (p: Point) => `${p.x} ${p.y}`;
  const path =
    corners
      .map((c, i) => {
        const turn = c.style === 'Rounded' ? `Q ${xy(c.here)} ${xy(c.end)}` : `L ${xy(c.end)}`;
        return `${i === 0 ? 'M' : 'L'} ${xy(c.start)} ${c.style ? turn : ''}`;
      })
      .join(' ') + ' Z';

  return (
    <div className="drawing" style={{ aspectRatio: `${box.w} / ${box.h}`, maxWidth: (520 * box.w) / box.h }}>
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label="Counter seen from above">
        <path className="top" d={path} />
        {corners.map((c, i) => {
          const line = { x1: c.end.x, y1: c.end.y, x2: corners[(i + 1) % corners.length].start.x, y2: corners[(i + 1) % corners.length].start.y };
          const kind = sideKind(design, i);
          return (
            <g key={i} className="side" {...clickable(`Side ${i + 1}: ${SIDE_NAMES[kind]}. Click to change.`, () => onChange(nextSide(design, i)))}>
              <title>{SIDE_NAMES[kind]} (click to change)</title>
              <line className="hit" {...line} />
              <line className={kind} {...line} />
            </g>
          );
        })}
        {corners.map((c, i) => {
          if (!isOutsideCorner(outline, i)) return null;
          const name = `${c.style ?? 'Square'} corner`;
          // The dot sits just outside the corner, so the corner's shape stays visible.
          const before = outline[(i + outline.length - 1) % outline.length];
          const after = outline[(i + 1) % outline.length];
          const awayX = Math.sign(2 * c.here.x - before.x - after.x);
          const awayY = Math.sign(2 * c.here.y - before.y - after.y);
          return (
            <circle
              key={i}
              className={c.style ? 'corner shaped' : 'corner'}
              cx={c.here.x + awayX * radius * 0.8}
              cy={c.here.y + awayY * radius * 0.8}
              r={radius * 0.55}
              {...clickable(`${name}. Click to change.`, () => onChange(nextCorner(design, i)))}
            >
              <title>{name} (click to change)</title>
            </circle>
          );
        })}
      </svg>
      {labels(design.shape, outline, pad * 0.55).map((label) => (
        <label
          key={`${design.shape}-${label.field}`}
          className="size"
          style={{ left: `${((label.x - box.x) / box.w) * 100}%`, top: `${((label.y - box.y) / box.h) * 100}%` }}
        >
          <SizeInput name={label.name} value={design[label.field]} onChange={(v) => onResize(label.field, v)} />
        </label>
      ))}
    </div>
  );
}
