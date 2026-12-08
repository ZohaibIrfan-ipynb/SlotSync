import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../store';
import { classAt, classLines, COURSES, DAYS, HOURS, hourLabel, pad } from '../lib/model';
import { Dialog } from '../components/ui';

// S04 Timetable Setup — tap + to add a class block; tap a block again to remove it.
export default function TimetableSetup() {
  const { s, update, toast } = useApp();
  const nav = useNavigate();
  const [pick, setPick] = useState<{ d: number; h: number } | null>(null);

  const tapCell = (d: number, h: number) => {
    const c = classAt(s.classes, d, h);
    if (!c) { setPick({ d, h }); return; }
    update((x) => { x.classes = x.classes.filter((k) => k.id !== c.id); });
    toast(`${c.code} removed from ${DAYS[d]} ${hourLabel(h)}.`, { label: 'Undo', run: () => update((x) => { x.classes.push(c); }) });
  };
  const add = (code: string) => {
    if (!pick) return;
    update((x) => { x.classes.push({ id: `c${Date.now()}`, day: pick.d, hour: pick.h, code }); });
    setPick(null);
  };
  const save = () => {
    update((x) => { x.setupDone = true; });
    toast('Timetable saved.');
    nav('/home', { replace: true });
  };
  const lines = classLines(s.classes);

  return (
    <main className="screen" style={{ paddingTop: 24 }}>
      <div className="row between">
        <h1 className="h2">Timetable setup</h1>
        <button className="btn tint" style={{ minWidth: 0, borderRadius: 999 }} onClick={() => nav('/import')}>Import</button>
      </div>
      <p className="body muted">Tap + to add a class block.</p>
      <div className="grid-card">
        <div className="wgrid" role="grid" aria-label="Weekly timetable">
          <span className="tm">Time</span>
          {DAYS.map((d) => <span key={d} className="hd">{d}</span>)}
          {HOURS.map((h) => [
            <span key={`t${h}`} className="tm">{pad(h)}</span>,
            ...DAYS.map((d, di) => {
              const c = classAt(s.classes, di, h);
              return (
                <button key={`${di}-${h}`} className={`cell ${c ? 'setup-class' : 'plus'}`} onClick={() => tapCell(di, h)}
                  aria-label={c ? `${d} ${hourLabel(h)}: ${c.code}. Tap to remove.` : `${d} ${hourLabel(h)}: empty. Tap to add a class.`}>
                  {c ? c.code : <Plus size={16} />}
                </button>
              );
            }),
          ])}
        </div>
      </div>
      <div className="col">
        <p className="title">Scheduled classes</p>
        {lines.length ? lines.map((l) => <p key={l} className="small muted">{l}</p>)
          : <p className="small muted">No classes yet. Tap + to add one, or import a calendar file. You can also save an empty timetable.</p>}
      </div>
      <div className="spacer" />
      <button className="btn primary block" onClick={save}>Save</button>
      <p className="caption muted" style={{ textAlign: 'center' }}>Tap a new class again to remove it.</p>

      {pick && (
        <Dialog sheet title={`Add a class · ${DAYS[pick.d]} ${hourLabel(pick.h)}`} onClose={() => setPick(null)}
          actions={<><span /><button className="btn secondary" onClick={() => setPick(null)}>Cancel</button></>}>
          <div className="list">
            {COURSES.map((c) => (
              <button key={c} className="card tap" onClick={() => add(c.split(' ')[0])}><span className="grow">{c}</span></button>
            ))}
          </div>
        </Dialog>
      )}
    </main>
  );
}
