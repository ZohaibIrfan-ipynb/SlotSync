import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { CalendarPlus, MapPin, Share2 } from 'lucide-react';
import { useApp } from '../store';
import { DAY_FULL, groupOf, ME, meetingIcs, pad, slotLabel } from '../lib/model';
import { Avatar, Dialog, TopBar } from '../components/ui';

// S12 Meeting Detail — the confirmed meeting in one place: calendar (FR-21), WhatsApp (FR-22), room (FR-23).
export default function MeetingDetail() {
  const { id = '' } = useParams();
  const { s, update, toast } = useApp();
  const nav = useNavigate();
  const [cancelling, setCancelling] = useState(false);
  const m = s.meetings.find((x) => x.id === id);
  const g = m && groupOf(s, m.groupId);
  if (!m || !g) return <Navigate to="/home" replace />;
  const organizer = g.organizerId === ME;
  const time = `${pad(m.hour)}:00–${pad(m.hour + m.len)}:00`;

  const addToCalendar = () => {
    const blob = new Blob([meetingIcs(m, g.name)], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${g.name.replace(/\s+/g, '-')}-meeting.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Calendar file downloaded. Open it to add the meeting and its 30-minute reminder.');
  };
  const share = () => {
    const text = encodeURIComponent(`${g.name} meeting: ${DAY_FULL[m.day]} ${time}${m.room ? `, Room ${m.room.name} (requested)` : ''}. Sent from SlotSync.`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
  };
  const cancel = () => {
    update((d) => {
      const mm = d.meetings.find((x) => x.id === id)!; mm.status = 'cancelled';
      d.votes = d.votes.filter((v) => v.groupId !== g.id);
      d.notes.unshift({ id: `n${Date.now()}`, kind: 'activity', groupId: g.id, title: `Meeting cancelled · ${g.name}`, body: `${slotLabel(m.day, m.hour, m.len)} will not take place`, at: Date.now(), to: `/meeting/${id}` });
    });
    setCancelling(false);
    toast('Meeting cancelled. Members have been told.');
  };

  if (m.status === 'cancelled') {
    return (
      <>
        <TopBar title="Meeting Detail" back={`/groups/${g.id}`} />
        <main className="screen">
          <div className="col" style={{ gap: 2 }}><h1 className="h1">Meeting cancelled</h1><p className="small muted">{g.name} · this meeting will not take place.</p></div>
          <div className="card">
            <p className="title">{DAY_FULL[m.day]}</p>
            <p className="h2" style={{ textDecoration: 'line-through' }}>{time}</p>
            {m.room && <p className="small muted">Previous room: {m.room.name}</p>}
            <p className="small danger-text">Cancelled · no upcoming reminder</p>
          </div>
          <p className="small muted">Previously attending: {g.members.length} members</p>
          <div className="spacer" />
          {organizer && <button className="btn primary block" onClick={() => nav(`/groups/${g.id}/heatmap`)}>Find another time</button>}
          <button className="btn secondary block" onClick={() => nav(`/groups/${g.id}`)}>Back to group</button>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Meeting Detail" back={`/groups/${g.id}`} />
      <main className="screen">
        <div className="col" style={{ gap: 2 }}><h1 className="h2">{g.name}</h1><p className="small muted">Your group meeting, all in one place.</p></div>
        <div className="card">
          <p className="title">{DAY_FULL[m.day]}</p>
          <p className="h1">{time}</p>
          <p className="small muted"><MapPin size={14} /> {m.room ? `Room ${m.room.name} (requested)` : 'No room requested yet'}</p>
          <p className="small muted">{g.members.length} attending · reminder 30 min before</p>
        </div>
        <button className="btn primary block" onClick={addToCalendar}><CalendarPlus size={20} /> Add to calendar</button>
        <button className="btn secondary block" onClick={share}><Share2 size={20} /> Share to WhatsApp</button>
        {organizer
          ? <button className="btn secondary block" onClick={() => nav(`/meeting/${m.id}/room`)}>{m.room ? 'Change study room' : 'Request room'}</button>
          : <p className="small muted">Only the organizer can request a study room.</p>}
        <div className="card" style={{ background: 'var(--primary-tint)', borderColor: 'transparent' }}>
          <p className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Attendees</p>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {g.members.map((mm) => <span key={mm.id} title={mm.name}><Avatar name={mm.name} filled /></span>)}
          </div>
          <p className="caption muted" style={{ marginTop: 8 }}>{g.members.map((x) => x.name).join(' · ')}</p>
        </div>
        {organizer && <button className="btn danger-text" onClick={() => setCancelling(true)}>Cancel meeting</button>}
      </main>
      {cancelling && (
        <Dialog title="Cancel this meeting?" onClose={() => setCancelling(false)}
          actions={<><button className="btn secondary" onClick={() => setCancelling(false)}>Keep it</button><button className="btn danger" onClick={cancel}>Cancel meeting</button></>}>
          <p className="body muted">Members will be told it will not take place. You can find another time afterwards.</p>
        </Dialog>
      )}
    </>
  );
}
