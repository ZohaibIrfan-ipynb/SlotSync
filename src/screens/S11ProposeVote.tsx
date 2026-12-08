import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useApp } from '../store';
import { DAY_FULL, groupOf, ME, pad, slotLabel, tally } from '../lib/model';
import { OfflineBanner, TopBar } from '../components/ui';

// S11 Propose & Vote — members vote for every slot that works; the organizer confirms (or breaks a tie).
export default function ProposeVote() {
  const { id = '' } = useParams();
  const { s, update, toast, online } = useApp();
  const nav = useNavigate();
  const [choice, setChoice] = useState<number | null>(null);
  const [tieView, setTieView] = useState(false);
  const g = groupOf(s, id);
  const v = s.votes.find((x) => x.groupId === id);
  if (!g) return <Navigate to="/groups" replace />;
  if (!v) return <Navigate to={`/groups/${id}/heatmap`} replace />;
  const n = g.members.length;
  const organizer = g.organizerId === ME;
  const orgName = g.members.find((m) => m.id === g.organizerId)?.name ?? 'the organizer';
  const { counts, leaders, tied } = tally(v);

  if (v.status === 'confirmed' && v.chosen !== undefined) {
    const c = v.slots[v.chosen];
    const meeting = s.meetings.find((m) => m.groupId === g.id && m.status === 'confirmed');
    return (
      <>
        <TopBar title="Propose & Vote" back={`/groups/${g.id}`} />
        <main className="screen">
          <div className="col" style={{ gap: 2 }}><h1 className="h1">Meeting confirmed</h1><p className="small muted">{g.name} · voting is now closed.</p></div>
          <div className="card">
            <p className="title">{DAY_FULL[c.day]}</p>
            <p className="h1">{pad(c.hour)}:00–{pad(c.hour + c.len)}:00</p>
            <p className="body success-text">Confirmed · {c.voters.length} votes</p>
            <p className="small muted">Only the meeting time is confirmed.</p>
          </div>
          {meeting && <button className="btn primary block" onClick={() => nav(`/meeting/${meeting.id}`)}>View meeting</button>}
          <p className="body muted">Voting is closed. Members can now view the meeting details.</p>
        </main>
      </>
    );
  }

  const mine = (i: number) => v.slots[i].voters.includes(ME);
  const toggle = (i: number) => {
    if (!online) { toast('You’re offline. Reconnect to vote.'); return; }
    update((d) => {
      const slot = d.votes.find((x) => x.groupId === id)!.slots[i];
      slot.voters = slot.voters.includes(ME) ? slot.voters.filter((x) => x !== ME) : [...slot.voters, ME];
      d.notes = d.notes.filter((nt) => !(nt.kind === 'vote' && nt.groupId === id));
    });
    if (!mine(i) && !organizer) toast(`Vote saved. ${orgName} will confirm the final time.`);
  };
  const confirm = () => {
    const idx = tied ? choice : leaders[0];
    if (idx === null || idx === undefined) return;
    if (!online) { toast('You’re offline. Reconnect to confirm.'); return; }
    const c = v.slots[idx];
    const mid = `m-${g.id}-${Date.now()}`;
    update((d) => {
      const vv = d.votes.find((x) => x.groupId === id)!;
      vv.status = 'confirmed'; vv.chosen = idx;
      d.meetings = d.meetings.filter((m) => m.groupId !== g.id);
      d.meetings.push({ id: mid, groupId: g.id, day: c.day, hour: c.hour, len: c.len, status: 'confirmed', votes: c.voters.length });
      d.notes.unshift({ id: `n${Date.now()}`, kind: 'closed', groupId: g.id, title: `Vote closed · ${g.name}`, body: `${slotLabel(c.day, c.hour, c.len)} confirmed`, at: Date.now(), to: `/meeting/${mid}` });
    });
    toast('Meeting confirmed. Members have been notified.');
  };
  const tieMode = organizer && tied && tieView;

  return (
    <>
      <TopBar title="Propose & Vote" back={`/groups/${g.id}`} />
      <main className="screen">
        {!online && <OfflineBanner onRetry={() => update((d) => { d.settings.offline = false; })} />}
        <div className="col" style={{ gap: 2 }}>
          <h1 className="h1">{tieMode ? 'Tied votes' : g.name}</h1>
          <p className="small muted">{tieMode ? `${g.name} · ${leaders.length === 2 ? 'two' : leaders.length} slots share the lead.` : 'Vote for every slot that works for you.'}</p>
        </div>
        <div className="row between"><span className="title primary-text">Live tally</span><span className="small muted">{n} members</span></div>
        <div className="list">
          {v.slots.map((sl, i) => {
            const isLeader = leaders.includes(i);
            return (
              <div key={i} className={`card${(tieMode ? choice === i : mine(i)) ? ' selected' : ''}`}>
                <p className="title">{tieMode ? (isLeader ? 'Joint 1' : String(i + 1)) + ' · ' : ''}{slotLabel(sl.day, sl.hour, sl.len)}</p>
                <div className="row between" style={{ marginTop: 8 }}>
                  <p className="small muted">{tieMode ? `${counts[i]} vote${counts[i] === 1 ? '' : 's'}${isLeader ? ' · tied' : ''}` : `Votes: ${counts[i]}`}{mine(i) ? ' · incl. you' : ''}</p>
                  {tieMode ? (
                    <button className={`btn tint${choice === i ? ' on' : ''}`} disabled={!isLeader} onClick={() => setChoice(i)}>{isLeader ? (choice === i ? 'Chosen' : 'Choose') : 'Not tied'}</button>
                  ) : (
                    <button className={`btn tint${mine(i) ? ' on' : ''}`} aria-pressed={mine(i)} onClick={() => toggle(i)}>{mine(i) ? <><Check size={18} /> Voted</> : 'Vote'}</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {tieMode && <p className="small muted">Organizer only · choose one of the tied slots.</p>}
        {tieMode && <button className="btn text" onClick={() => { setTieView(false); setChoice(null); }}>Back to voting</button>}
        <div className="spacer" />
        {organizer ? (
          <>
            {!tieMode && <p className="small muted">{tied ? `${leaders.length === 2 ? 'Two' : leaders.length} slots are tied at ${counts[leaders[0]]} votes.` : 'Organizer only'}</p>}
            {!tieMode && tied
              ? <button className="btn primary block" onClick={() => setTieView(true)}>Choose between tied slots</button>
              : <button className="btn primary block" disabled={tieMode ? choice === null : leaders.length === 0} onClick={confirm}>Confirm winning slot</button>}
            <p className="small muted">{leaders.length === 0 ? 'No votes yet. Confirm unlocks after the first vote.' : 'Only the organizer can confirm the final time.'}</p>
          </>
        ) : (
          <p className="small muted">Only the organizer, {orgName}, can confirm the final time.</p>
        )}
      </main>
    </>
  );
}
