import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store';
import { groupOf, slotLabel } from '../lib/model';
import { OfflineBanner, TopBar } from '../components/ui';

const ROOMS = [{ name: 'R-12', seats: 6 }, { name: 'R-17', seats: 4 }, { name: 'R-20', seats: 8 }];
// Sample room timetable: Friday rooms are all booked; R-20 is busy on Tuesday and Wednesday mornings.
const busy = (room: string, day: number, hour: number) => day === 4 || (room === 'R-20' && (day === 1 || day === 2) && hour < 12);

// S13 Study Room — request a room for the confirmed time; it is "requested", never "booked" (staff confirm).
export default function StudyRoom() {
  const { id = '' } = useParams();
  const { s, update, online, toast } = useApp();
  const nav = useNavigate();
  const m = s.meetings.find((x) => x.id === id);
  const g = m && groupOf(s, m.groupId);
  const [sel, setSel] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  if (!m || !g) return <Navigate to="/home" replace />;
  const when = `${slotLabel(m.day, m.hour, m.len)} · ${g.name}`;
  const rooms = ROOMS.map((r) => ({ ...r, busy: busy(r.name, m.day, m.hour) }));
  const none = rooms.every((r) => r.busy);

  const send = () => {
    if (!sel) return;
    if (!online) { toast('You’re offline. Reconnect to send the request.'); return; }
    const r = ROOMS.find((x) => x.name === sel)!;
    update((d) => { d.meetings.find((x) => x.id === id)!.room = { name: r.name, seats: r.seats, status: 'requested' }; });
    setChanging(false);
    toast('Request sent.');
  };

  if (m.room && !changing) {
    return (
      <>
        <TopBar title="Study Room" back={`/meeting/${m.id}`} />
        <main className="screen">
          <div className="col" style={{ gap: 2 }}><h1 className="h2">Request sent</h1><p className="small muted">{when}</p></div>
          <div className="card selected"><div className="row between"><p className="title">{m.room.name}</p><span className="small warning-text">Pending</span></div><p className="small muted">{m.room.seats} seats</p></div>
          <p className="body success-text" style={{ fontWeight: 600 }}>Awaiting room confirmation</p>
          <p className="small muted">Your request is sent. The room is not booked yet.</p>
          <div className="spacer" />
          <button className="btn secondary block" onClick={() => { setChanging(true); setSel(null); }}>Change room</button>
          <button className="btn primary block" onClick={() => nav(`/meeting/${m.id}`)}>Back to meeting</button>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Study Room" back={`/meeting/${m.id}`} />
      <main className="screen">
        {!online && <OfflineBanner onRetry={() => update((d) => { d.settings.offline = false; })} />}
        <div className="col" style={{ gap: 2 }}><h1 className="h2">{none ? 'No rooms available' : 'Find a room'}</h1><p className="small muted">{when}{none ? '' : ' · pick a room'}</p></div>
        <div className="list" role="radiogroup" aria-label="Rooms">
          {rooms.map((r) => (
            <button key={r.name} role="radio" aria-checked={sel === r.name} disabled={r.busy}
              className={`card tap${sel === r.name ? ' selected' : ''}`} style={r.busy ? { opacity: 0.6, cursor: 'not-allowed' } : undefined} onClick={() => setSel(r.name)}>
              <span className="grow"><span className="title" style={{ display: 'block' }}>{r.name}</span><span className="small muted">{r.busy ? 'Unavailable for this time' : `${r.seats} seats`}</span></span>
              <span className={`small ${r.busy ? 'muted' : 'primary-text'}`}>{r.busy ? 'Busy' : sel === r.name ? 'Free · selected' : 'Free'}</span>
            </button>
          ))}
        </div>
        {none ? (
          <>
            <p className="small muted">Choose another time to find an available room.</p>
            <div className="spacer" />
            <button className="btn primary block" onClick={() => nav(`/groups/${g.id}/heatmap`)}>Change time</button>
            <button className="btn secondary block" onClick={() => nav(`/meeting/${m.id}`)}>Back to meeting</button>
          </>
        ) : (
          <>
            <p className="small muted">{sel ? `Selected: ${sel} · ${ROOMS.find((x) => x.name === sel)!.seats} seats` : 'Select a free room.'}</p>
            <div className="spacer" />
            <button className="btn primary block" disabled={!sel} onClick={send}>Send Request</button>
            <p className="caption muted" style={{ textAlign: 'center' }}>Send a request for your selected room.</p>
          </>
        )}
      </main>
    </>
  );
}
