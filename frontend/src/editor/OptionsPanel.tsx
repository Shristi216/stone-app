import type { CounterDesign, Cutout } from '../api';
import { SIDE_NAMES, type SideKind } from './outline';
import { EDGE_PROFILES, MATERIALS } from './shapes';

const CUTOUTS: [Cutout, string][] = [
  ['undermountSinks', 'Undermount sinks'],
  ['dropInSinks', 'Drop-in sinks'],
  ['cooktops', 'Cooktops'],
  ['faucetHoles', 'Faucet holes'],
];

export function OptionsPanel({ design, onChange }: { design: CounterDesign; onChange: (design: CounterDesign) => void }) {
  return (
    <section className="card options">
      <ul className="legend">
        {(Object.keys(SIDE_NAMES) as SideKind[]).map((kind) => (
          <li key={kind}><span className={`swatch ${kind}`} />{SIDE_NAMES[kind]}</li>
        ))}
      </ul>
      <p className="muted">Click a side to change it. Click a round dot to round or clip that corner.</p>

      <div className="fields">
        <label>
          Material
          <select value={design.material} onChange={(e) => onChange({ ...design, material: e.target.value })}>
            {MATERIALS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>
          Edge profile
          <select value={design.edgeProfile} onChange={(e) => onChange({ ...design, edgeProfile: e.target.value })}>
            {EDGE_PROFILES.map((edge) => <option key={edge}>{edge}</option>)}
          </select>
        </label>
      </div>

      <div className="fields">
        {CUTOUTS.map(([field, name]) => (
          <div key={field} className="stepper">
            <span>{name}</span>
            <button type="button" aria-label={`Remove from ${name}`} disabled={design[field] === 0} onClick={() => onChange({ ...design, [field]: design[field] - 1 })}>−</button>
            <output>{design[field]}</output>
            <button type="button" aria-label={`Add to ${name}`} disabled={design[field] === 10} onClick={() => onChange({ ...design, [field]: design[field] + 1 })}>+</button>
          </div>
        ))}
      </div>
    </section>
  );
}
