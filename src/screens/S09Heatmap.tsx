import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useApp, useFakeLoad } from '../store';
import { DAYS, freeMap, groupOf, HOURS, hourLabel, key, ME, pad, responded, slotLabel } from '../lib/model';
import { Empty, heatStyle, Loading, TopBar } from '../components/ui';

// S09 Group Heatmap — every cell prints "free/total", so it works without colour; tap a cell to see who is free.
export default function Heatmap() {
  const { id = '' } = useParams();
  const { s } = useApp();
  const nav = useNavigate();
  const loading = useFakeLoad(800, [id]);
  const [len, setLen] = useState(1);
  const [allFree, setAllFree] = useState(false);
  const g = groupOf(s, id);
  const free = useMemo(() => (g ? freeMap(g, s.week, s.classes) : {}), [g, s.week, s.classes]);
  const firstBest = useMemo(() => Object.entries(free).sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? '0-8', [free]);
  const [sel, setSel] = useState<string | null>(null);
  if (!g) return <Navigate to="/groups" replace />;
  const n = g.members.length;
  const r = responded(g, s.week);
  const selected = sel ?? firstBest;
  const [sd, sh] = selected.split('-').map(Number);
  const names = (free[selected] || []).map((m) => (m === ME ? s.user?.name ?? 'You' : g.members.find((x) => x.id === m)?.name)).filter(Boolean);
  const allFreeCells = Object.entries(free).filter(([, v]) => v.length === n && n > 0).map(([k]) => k)
    .sort((a, b) => { const [ad, ah] = a.split('-').map(Number); const [bd, bh] = b.split('-').map(Number); return ad - bd || ah - bh; });
  const fits = (d: number, h: number) => {
    if (h + len - 1 > 15) return false;
    for (let i = 0; i < len; i++) { const c = free[key(d, h + i)].length; if (allFree ? c !== n : c * 2 < n) return false; }
    return true;
  };
  const filtered = len > 1 || allFree;
  const tooFew = r * 2 < n;

  return (
    <>
      <TopBar title="Group Heatmap" back={`/groups/${g.id}`} />
      <main className="screen">
        <div className="row between">
          <h1 className="h3">{g.name} {tooFew && <span className="small muted" style={{ fontWeight: 400 }}>{r}/{n} responded</span>}</h1>
          {!tooFew && <span className="small muted">Free / total members</span>}
        </div>
        {tooFew ? (
          <>
            <Empty text="Not enough responses" sub="Ask more members to add their availability, then check again." />
            <div className="spacer" />
            <button className="btn primary block" onClick={() => nav(`/groups/${g.id}`)}>Back to Group</button>
          </>
        ) : (
          <>
            <div className="chips" role="group" aria-label="Filters">
              <button className="chip" aria-pressed={len === 1} onClick={() => setLen(1)}>{len === 1 && <Check size={16} />}1 hour</button>
              <button className="chip" aria-pressed={len === 2} onClick={() => setLen(2)}>{len === 2 && <Check size={16} />}2 hours</button>
              <button className="chip" aria-pressed={allFree} onClick={() => setAllFree(!allFree)}>{allFree && <Check size={16} />}All free</button>
            </div>
            {loading && <Loading text="Loading group availability…" />}
            <div className="grid-card">
              <div className="wgrid" role="grid" aria-label={`${g.name} heatmap`}>
                <span className="tm">Time</span>
                {DAYS.map((d) => <span key={d} className="hd">{d}</span>)}
                {HOURS.map((h) => [
                  <span key={`t${h}`} className="tm">{hourLabel(h)}</span>,
                  ...DAYS.map((d, di) => {
                    const k = key(di, h);
                    const c = free[k].length;
                    if (loading) return <span key={k} className="hcell skeleton" />;
                    const dim = filtered && !fits(di, h);
                    return (
                      <button key={k} className={`hcell${selected === k ? ' sel' : ''}${dim ? ' dim' : ''}`} style={heatStyle(c, n, s.settings.cb)}
                        onClick={() => setSel(k)} aria-pressed={selected === k} aria-label={`${d} ${hourLabel(h)}: ${c} of ${n} free`}>
                        {c}/{n}
                      </button>
                    );
                  }),
                ])}
              </div>
            </div>
            {!loading && (
              <>
                <div className="card selected" aria-live="polite">
                  <div className="row between"><p className="title">Who’s free</p><span className="small primary-text">{names.length}/{n} free</span></div>
                  <p className="small muted">{slotLabel(sd, sh)}</p>
                  <p className="small">{names.length ? names.join(' · ') : 'Nobody is free at this hour.'}</p>
                </div>
                <p className="small muted">
                  {allFreeCells.length ? `${n}/${n} free: ${allFreeCells.slice(0, 3).map((k) => { const [d, h] = k.split('-').map(Number); return `${DAYS[d]} ${pad(h)}:00–${pad(h + 1)}:00`; }).join(' and ')}` : 'No hour where everyone is free yet.'}
                </p>
              </>
            )}
            <div className="spacer" />
            <button className="btn primary block" disabled={loading} onClick={() => nav(`/groups/${g.id}/slots?len=${len}&all=${allFree ? 1 : 0}`)}>See Suggestions</button>
          </>
        )}
      </main>
    </>
  );
}
