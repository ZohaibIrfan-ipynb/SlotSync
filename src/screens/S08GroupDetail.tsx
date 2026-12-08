import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store';
import { groupOf, ME, responded } from '../lib/model';
import { Avatar, Dialog, TopBar } from '../components/ui';

// S08 Group Detail — who has marked their week, a reminder for the rest, and "Find a Time".
export default function GroupDetail() {
  const { id = '' } = useParams();
  const { s, update, toast, t } = useApp();
  const nav = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [reminded, setReminded] = useState(false);
  const g = groupOf(s, id);
  if (!g) return <Navigate to="/groups" replace />;
  const n = g.members.length;
  const r = responded(g, s.week);
  const pending = n - r;
  const vote = s.votes.find((v) => v.groupId === g.id && v.status === 'open');
  const meeting = s.meetings.find((m) => m.groupId === g.id && m.status === 'confirmed');
  const isMine = (id: string) => id === ME;
  const status = (mId: string) => (isMine(mId) ? Object.values(s.week).includes('free') : g.members.find((m) => m.id === mId)!.responded);

  const leave = () => {
    const idx = s.groups.findIndex((x) => x.id === g.id);
    const copy = structuredClone(g);
    update((d) => { d.groups = d.groups.filter((x) => x.id !== g.id); });
    setLeaving(false);
    nav('/groups', { replace: true });
    toast(`You left ${g.name}.`, { label: 'Undo', run: () => { update((d) => { d.groups.splice(idx, 0, copy); }); } });
  };

  return (
    <>
      <TopBar title="Group Detail" back="/groups" />
      <main className="screen">
        <div className="card">
          <h1 className="h2">{g.name}</h1>
          <p className="small muted">{g.course}</p>
          {r * 2 < n && <p className="body warning-text" style={{ marginTop: 8, fontWeight: 600 }}>Waiting for responses</p>}
          {g.organizerId === ME && <p className="caption muted" style={{ marginTop: 4 }}>You are the organizer</p>}
        </div>
        <div className="row between">
          <h2 className="h2">Members</h2>
          <span className="badge">{r}/{n} {t('responded')}</span>
        </div>
        <div className="list">
          {g.members.map((m) => (
            <div key={m.id} className="card row" style={{ padding: '10px 16px' }}>
              <Avatar name={m.name} />
              <span className="grow body">{m.name}{isMine(m.id) ? ' (you)' : ''}</span>
              {status(m.id) ? <span className="status success-text">Responded</span> : <span className="status muted">Pending</span>}
            </div>
          ))}
        </div>
        <button className="btn secondary block" disabled={pending === 0 || reminded}
          onClick={() => { setReminded(true); toast(`Reminder sent to ${pending} member${pending > 1 ? 's' : ''}.`); }}>
          {pending === 0 ? 'Everyone has responded' : reminded ? 'Reminder sent' : 'Remind non-responders'}
        </button>
        {vote && <button className="btn secondary block" onClick={() => nav(`/groups/${g.id}/vote`)}>Vote is open · go to vote</button>}
        {meeting && <button className="btn secondary block" onClick={() => nav(`/meeting/${meeting.id}`)}>View confirmed meeting</button>}
        <div className="spacer" />
        <button className="btn primary block" onClick={() => nav(`/groups/${g.id}/heatmap`)}>Find a Time</button>
        <button className="btn danger-text" onClick={() => setLeaving(true)}>Leave group</button>
      </main>
      {leaving && (
        <Dialog title={`Leave ${g.name}?`} onClose={() => setLeaving(false)}
          actions={<><button className="btn secondary" onClick={() => setLeaving(false)}>Cancel</button><button className="btn danger" onClick={leave}>Leave group</button></>}>
          <p className="body muted">You can rejoin later with an invitation from a group member.</p>
        </Dialog>
      )}
    </>
  );
}
