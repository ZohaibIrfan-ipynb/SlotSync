import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, CheckSquare, Square } from 'lucide-react';
import { useApp } from '../store';
import { classLines, parseIcs, SAMPLE_ICS, type ClassBlock } from '../lib/model';
import { TopBar } from '../components/ui';

// S15 Import Timetable — pick an .ics file, review the detected classes, then confirm.
export default function ImportTimetable() {
  const { update, toast } = useApp();
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<{ line: string; blocks: ClassBlock[]; on: boolean }[] | null>(null);
  const [err, setErr] = useState('');
  const [fileName, setFileName] = useState('');

  const read = (text: string, name: string) => {
    const blocks = parseIcs(text);
    setFileName(name);
    if (!blocks || !blocks.length) { setFound(null); setErr(blocks ? 'No weekday classes between 08:00 and 16:00 were found in this file.' : 'That file isn’t a calendar. Choose a file that ends in .ics.'); return; }
    setErr('');
    // group the hourly blocks back into one row per class
    const rows = new Map<string, ClassBlock[]>();
    blocks.forEach((b) => { const k = b.id.split('-')[0]; rows.set(k, [...(rows.get(k) || []), b]); });
    setFound([...rows.values()].map((bs) => ({ line: classLines(bs)[0], blocks: bs, on: true })));
  };
  const onFile = (f?: File) => { if (f) f.text().then((t) => read(t, f.name)); };
  const selected = found?.filter((r) => r.on) ?? [];
  const confirm = () => {
    const blocks = selected.flatMap((r) => r.blocks);
    update((d) => {
      d.classes = d.classes.filter((c) => !blocks.some((b) => b.day === c.day && b.hour === c.hour));
      blocks.forEach((b, i) => d.classes.push({ ...b, id: `imp${Date.now()}${i}` }));
      d.setupDone = true;
    });
    toast(`${selected.length} classes imported. Class hours are marked busy.`);
    nav('/week', { replace: true });
  };

  return (
    <>
      <TopBar title="Import timetable" bell={false} />
      <main className="screen">
        <p className="body muted">Choose a calendar file, then review your classes.</p>
        <button className="card" onClick={() => input.current?.click()}
          style={{ borderStyle: 'dashed', borderColor: 'var(--primary)', background: 'var(--primary-tint)', textAlign: 'center', padding: 24 }}>
          <ArrowDown className="primary-text" />
          <p className="title primary-text">Tap to pick a .ics file</p>
          <p className="small muted">{fileName || 'Import your classes from a calendar file'}</p>
        </button>
        <input ref={input} type="file" accept=".ics,text/calendar" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <button className="btn text" onClick={() => read(SAMPLE_ICS, 'sample-timetable.ics')}>Use the sample FAST timetable</button>
        {err && <div className="banner error" role="alert"><div className="grow"><p className="body">{err}</p><p className="small muted">Export your timetable from Google Calendar or Outlook as .ics.</p></div></div>}
        {found && (
          <>
            <div className="col" style={{ gap: 2 }}>
              <p className="title">Detected classes</p>
              <p className="caption muted">{fileName} · {found.length} classes</p>
            </div>
            <div className="list">
              {found.map((r, i) => (
                <button key={r.line} className={`card tap${r.on ? ' selected' : ''}`} role="checkbox" aria-checked={r.on}
                  onClick={() => setFound(found.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))}>
                  <span className="grow body">{r.line}</span>
                  {r.on ? <CheckSquare className="primary-text" /> : <Square className="muted" />}
                </button>
              ))}
            </div>
            <p className="small muted">Check the days and times before you confirm.</p>
          </>
        )}
        <div className="spacer" />
        <button className="btn primary block" disabled={!selected.length} onClick={confirm}>Confirm</button>
        <p className="caption muted" style={{ textAlign: 'center' }}>{found ? `${selected.length} classes selected` : 'No file chosen yet'}</p>
      </main>
    </>
  );
}
