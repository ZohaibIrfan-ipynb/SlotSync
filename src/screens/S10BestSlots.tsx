import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../store';
import { bestSlots, freeMap, groupOf, ME, slotLabel } from '../lib/model';
import { Empty, OfflineBanner, TopBar } from '../components/ui';

// S10 Best Slots — three ranked choices (Hick's law); the organizer proposes them for a vote.
export default function BestSlots() {
  const { id = '' } = useParams();
  const [q] = useSearchParams();
  const { s, update, toast, online } = useApp();
  const nav = useNavigate();
  const g = groupOf(s, id);
  if (!g) return <Navigate to="/groups" replace />;
  const len = Number(q.get('len') || 1);
  const all = q.get('all') === '1';
  const n = g.members.length;
  const free = freeMap(g, s.week, s.classes);
  const best = bestSlots(free, n, len, all);
  const organizer = g.organizerId === ME;
  const orgName = g.members.find((m) => m.id === g.organizerId)?.name ?? 'the organizer';
  const open = s.votes.find((v) => v.groupId === g.id && v.status === 'open');

  const propose = (first: number) => {
    if (!online) { toast('You’re offline. Reconnect to start a vote.'); return; }
    if (open) { toast('A vote is already open for this group.'); nav(`/groups/${g.id}/vote`); return; }
    const order = [best[first], ...best.filter((_, i) => i !== first)];
    update((d) => {
      d.votes = d.votes.filter((v) => v.groupId !== g.id);
      // Members' votes arrive from their saved availability: everyone free for the whole slot votes for it.
      d.votes.push({ groupId: g.id, status: 'open', proposedAt: Date.now(), slots: order.map((b) => ({
        day: b.day, hour: b.hour, len: b.len,
        voters: g.members.filter((m) => m.id !== ME && Array.from({ length: b.len }, (_, i) => free[`${b.day}-${b.hour + i}`].includes(m.id)).every(Boolean)).map((m) => m.id),
      })) });
    });
    toast('Vote started. Members have been notified.');
    nav(`/groups/${g.id}/vote`);
  };

  return (
    <>
      <TopBar title="Best Slots" back={`/groups/${g.id}/heatmap`} />
      <main className="screen">
        {!online && <OfflineBanner onRetry={() => update((d) => { d.settings.offline = false; })} />}
        {best.length === 0 ? (
          <>
            <div className="col"><h1 className="h2">No matching slot</h1><p className="small muted">{g.name} · {n} members · {len}-hour meeting{all ? ' · everyone free' : ''}</p></div>
            <Empty text={`No shared ${len === 1 ? 'one' : 'two'}-hour slot yet.`} sub="Try a different duration or ask members to update their availability.">
              <button className="btn primary" onClick={() => nav('/week')}>Edit availability</button>
            </Empty>
            <button className="btn secondary block" onClick={() => nav(`/groups/${g.id}/heatmap`)}>Change filters</button>
          </>
        ) : (
          <>
            <div className="col" style={{ gap: 2 }}><h1 className="h2">{g.name}</h1><p className="small muted">Top three times, ranked for your group.</p></div>
            <div className="list">
              {best.map((b, i) => (
                <div key={`${b.day}-${b.hour}`} className={`card${i === 0 ? ' selected' : ''}`}>
                  <p className="title">{i + 1} · {slotLabel(b.day, b.hour, b.len)}</p>
                  <div className="row between" style={{ marginTop: 8 }}>
                    <p className="small muted">{b.count} of {n} can attend</p>
                    {organizer && <button className="btn primary" onClick={() => propose(i)}>Propose</button>}
                  </div>
                </div>
              ))}
            </div>
            <div className="card" style={{ background: 'var(--primary-tint)', borderColor: 'transparent' }}>
              <p className="body primary-text" style={{ fontWeight: 600 }}>{best.every((b) => b.count === n) ? 'Everyone can make these times.' : best[0].count === n ? 'Everyone can make the top choice.' : `The best time suits ${best[0].count} of ${n} members.`}</p>
              <p className="small muted">{organizer ? 'Propose a slot to start a group vote.' : `Only the organizer, ${orgName}, can propose a time.`}</p>
            </div>
          </>
        )}
      </main>
    </>
  );
}
