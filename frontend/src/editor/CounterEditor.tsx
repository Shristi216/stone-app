import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { type CounterDesign, getQuote, type Quote, type Shape } from '../api';
import { CounterDrawing } from './CounterDrawing';
import { OptionsPanel } from './OptionsPanel';
import { QuotePanel } from './QuotePanel';
import { DEFAULTS } from './shapes';

const SHAPES: Shape[] = ['Rectangle', 'L', 'U'];

export function CounterEditor({ material }: { material: string }) {
  const [design, setDesign] = useState<CounterDesign>({
    ...DEFAULTS.L,
    material,
    edgeProfile: 'Eased',
    backsplashEdges: [],
    corners: [],
    undermountSinks: 0,
    dropInSinks: 0,
    cooktops: 0,
    faucetHoles: 0,
  });
  const { data, error } = useQuery({ queryKey: ['quote', design], queryFn: () => getQuote(design), retry: false });

  // The last valid result stays on screen while a new size is typed or is wrong.
  const [shown, setShown] = useState<{ design: CounterDesign; quote: Quote }>();
  useEffect(() => {
    if (data) setShown({ design, quote: data });
  }, [data, design]);

  const sameShape = shown?.design.shape === design.shape;

  return (
    <>
      <div className="shapes" role="group" aria-label="Counter shape">
        {SHAPES.map((shape) => (
          <button
            key={shape}
            type="button"
            aria-pressed={design.shape === shape}
            // A new shape has new sides, so side and corner choices start again.
            onClick={() => shape !== design.shape && setDesign({ ...design, ...DEFAULTS[shape], backsplashEdges: [], corners: [] })}
          >
            {shape === 'Rectangle' ? shape : `${shape} shape`}
          </button>
        ))}
      </div>
      {error && <p className="errors">{error.message}</p>}
      {!shown && !error && <p>Loading…</p>}
      {shown && (
        <div className="editor">
          <div>
            <section className="card">
              <CounterDrawing
                design={sameShape ? design : shown.design}
                outline={shown.quote.outline}
                onResize={(field, value) => setDesign({ ...design, [field]: value })}
                onChange={setDesign}
              />
            </section>
            <OptionsPanel design={design} onChange={setDesign} />
          </div>
          <QuotePanel quote={shown.quote} outdated={!!error} />
        </div>
      )}
    </>
  );
}
