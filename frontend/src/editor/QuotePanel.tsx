import type { Quote } from '../api';

const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export function QuotePanel({ quote, outdated }: { quote: Quote; outdated: boolean }) {
  return (
    <aside className={outdated ? 'card quote outdated' : 'card quote'} aria-live="polite">
      <h2>Estimate</h2>
      <p className="total">{money(quote.total)}</p>
      <p className="muted">Counter area: {quote.areaSqFt} sq ft</p>
      <table>
        <tbody>
          {quote.lines.map((line) => (
            <tr key={line.label}>
              <td>
                {line.label}
                <div className="muted">{line.quantity} {line.unit} × {money(line.rate)}</div>
              </td>
              <td className="amount">{money(line.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {quote.warnings.map((warning) => <p key={warning} className="warning">{warning}</p>)}
    </aside>
  );
}
