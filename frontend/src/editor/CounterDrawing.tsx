import { useState } from 'react';
import type { CounterDesign, Dimension, Point } from '../api';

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
      <span>{name}</span>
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
      <span>in</span>
    </>
  );
}

interface Props {
  design: CounterDesign;
  outline: Point[];
  onResize: (field: Dimension, value: number) => void;
}

export function CounterDrawing({ design, outline, onResize }: Props) {
  const width = Math.max(...outline.map((p) => p.x));
  const height = Math.max(...outline.map((p) => p.y));
  const pad = Math.max(width, height) * 0.28;
  const box = { x: -pad, y: -pad, w: width + pad * 2, h: height + pad * 2 };

  return (
    <div className="drawing" style={{ aspectRatio: `${box.w} / ${box.h}`, maxWidth: (520 * box.w) / box.h }}>
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="img" aria-label="Counter seen from above">
        <polygon points={outline.map((p) => `${p.x},${p.y}`).join(' ')} />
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
