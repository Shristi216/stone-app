import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type CounterDesign, type Job, saveDesign } from '../api';
import { money } from '../money';

// The order of clicks must not make two equal designs look different.
function fingerprint(d: CounterDesign) {
  const sorted = [...d.corners].sort((a, b) => a.index - b.index).map((c) => `${c.index}${c.style}`);
  const entries = Object.entries({
    ...d,
    finishedEdges: [...d.finishedEdges].sort(),
    backsplashEdges: [...d.backsplashEdges].sort(),
    corners: sorted,
  });
  return JSON.stringify(entries.sort(([a], [b]) => a.localeCompare(b)));
}

interface Props {
  job: Job;
  design: CounterDesign;
  // The live price, or undefined while the design is invalid or still being priced.
  total: number | undefined;
}

export function SaveBar({ job, design, total }: Props) {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (next: CounterDesign) => saveDesign(job.id, next),
    onSuccess: (saved) => {
      queryClient.setQueryData(['jobs', job.id], saved);
      queryClient.invalidateQueries({ queryKey: ['jobs'], exact: true });
    },
  });

  const saved = job.designJson ? (JSON.parse(job.designJson) as CounterDesign) : null;
  const unchanged = saved !== null && fingerprint(saved) === fingerprint(design);
  const ratesChanged = unchanged && total !== undefined && total !== job.quotedTotal;

  return (
    <div className="save">
      <button type="button" className="button" disabled={total === undefined || save.isPending} onClick={() => save.mutate(design)}>
        {save.isPending ? 'Saving…' : 'Save quote'}
      </button>
      <p className="muted" role="status">
        {!saved && 'Not saved yet'}
        {saved && (unchanged ? 'Saved' : 'Unsaved changes')}
        {job.quotedTotal !== null && ` · saved quote ${money(job.quotedTotal)}`}
      </p>
      {ratesChanged && <p className="warning">Rates have changed since this was saved. Save again to use the new price.</p>}
      {save.error && <p className="errors">{save.error.message}</p>}
    </div>
  );
}
