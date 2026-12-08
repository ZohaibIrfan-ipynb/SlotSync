import { DAYS } from '../lib/model';

/** The small "My Week" preview used on S01 and S02. */
export function MiniWeek({ title = 'My Week', overlap = false }: { title?: string; overlap?: boolean }) {
  const free = ['0-0', '3-0', '2-1', '1-2', '4-2'];
  const over = ['2-0', '1-1', '3-1', '0-2', '3-2'];
  return (
    <div className="card" aria-hidden style={{ padding: 14 }}>
      <p className="small" style={{ fontWeight: 600, marginBottom: 8 }}>{title}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
        {DAYS.map((d) => <span key={d} className="caption muted" style={{ textAlign: 'center' }}>{d === 'Thu' ? 'Th' : d[0]}</span>)}
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => {
          const k = `${c}-${r}`;
          const on = overlap ? over.includes(k) : free.includes(k);
          return (
            <span key={k} className={`cell${on ? ' free' : ''}`} style={{ height: 30, fontSize: 11 }}>
              {on ? (overlap ? '3' : 'Free') : '—'}
            </span>
          );
        }))}
      </div>
    </div>
  );
}
