import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useApp } from '../store';
import { ago, groupOf } from '../lib/model';
import { Empty, Switch, TopBar } from '../components/ui';

// S16 Notifications — vote requests, reminders and activity, with per-group mute.
export default function Notifications() {
  const { s, update, toast, now } = useApp();
  const nav = useNavigate();
  const visible = s.notes.filter((n) => !s.muted.includes(n.groupId) && groupOf(s, n.groupId)
    && !(n.kind === 'vote' && !s.settings.voteReq) && !(n.kind === 'reminder' && !s.settings.reminders));
  const dismiss = (id: string) => {
    const idx = s.notes.findIndex((n) => n.id === id);
    const note = s.notes[idx];
    update((d) => { d.notes = d.notes.filter((n) => n.id !== id); });
    toast('Notification dismissed.', { label: 'Undo', run: () => update((d) => { d.notes.splice(idx, 0, note); }) });
  };
  return (
    <>
      <TopBar title="Notifications" bell={false} />
      <main className="screen">
        {visible.length === 0 ? (
          <>
            <div className="col" style={{ gap: 2 }}><h1 className="h2">You’re all caught up</h1><p className="small muted">New vote requests and reminders will appear here.</p></div>
            <Empty text="No notifications."><button className="btn primary" onClick={() => nav('/home')}>Back to Home</button></Empty>
          </>
        ) : (
          <>
            <div className="col" style={{ gap: 2 }}><h1 className="h2">Stay up to date</h1><p className="small muted">Vote requests, reminders and group activity.</p></div>
            <div className="list">
              {visible.map((n) => (
                <div key={n.id} className="card">
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    <p className="title grow">{n.title}</p>
                    <button className="icon-btn" style={{ marginTop: -12, marginRight: -12 }} aria-label={`Dismiss ${n.title}`} onClick={() => dismiss(n.id)}><X size={20} /></button>
                  </div>
                  <div className="row between">
                    <p className="small muted">{n.body} · {ago(n.at, now)}</p>
                    <button className="btn primary" onClick={() => nav(n.to)}>{n.kind === 'vote' ? 'Vote' : 'Open'}</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        <h2 className="section-label">Per-group mute</h2>
        <div className="list">
          {s.groups.map((g) => (
            <div key={g.id} className="setting">
              <span className="grow">Mute {g.name}</span>
              <Switch label={`Mute ${g.name}`} on={s.muted.includes(g.id)} onChange={(v) => update((d) => { d.muted = v ? [...d.muted, g.id] : d.muted.filter((x) => x !== g.id); })} />
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
