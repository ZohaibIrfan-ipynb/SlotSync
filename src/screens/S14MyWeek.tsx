import { useEffect, useRef, useState } from 'react';
import { Check, CircleSlash } from 'lucide-react';
import { useApp } from '../store';
import { classAt, DAYS, HOURS, hourLabel, key, pad, type Mark, type Week } from '../lib/model';
import { LargeHeader } from '../components/ui';

let draftKeep: Week | null = null; // keeps unsaved painting if the user switches tabs

// S14 My Week — direct manipulation: choose a brush, then tap or drag across hours. Class hours are locked.
export default function MyWeek() {
  const { s, update, toast, t } = useApp();
  const [brush, setBrush] = useState<Mark>('free');
  const [draft, setDraft] = useState<Week>(() => draftKeep ?? { ...s.week });
  const [history, setHistory] = useState<Week[]>([]);
  const painting = useRef<{ mode: 'paint' | 'erase'; seen: Set<string> } | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(s.week);
  useEffect(() => { draftKeep = dirty ? draft : null; }, [draft, dirty]);

  const apply = (k: string, mode: 'paint' | 'erase') => setDraft((w) => {
    const n = { ...w };
    if (mode === 'paint') n[k] = brush; else delete n[k];
    return n;
  });
  const start = (k: string) => {
    const [d, h] = k.split('-').map(Number);
    if (classAt(s.classes, d, h)) { toast('Class time is busy. Change it in your timetable.'); return; }
    setHistory((hs) => [...hs.slice(-30), draft]);
    const mode = draft[k] === brush ? 'erase' : 'paint';
    painting.current = { mode, seen: new Set([k]) };
    apply(k, mode);
  };
  const move = (e: React.PointerEvent) => {
    const p = painting.current;
    if (!p) return;
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-k]');
    const k = el?.dataset.k;
    if (!k || p.seen.has(k)) return;
    const [d, h] = k.split('-').map(Number);
    if (classAt(s.classes, d, h)) return;
    p.seen.add(k);
    apply(k, p.mode);
  };
  useEffect(() => {
    const end = () => { painting.current = null; };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
  }, []);

  const undo = () => { const last = history[history.length - 1]; if (last) { setDraft(last); setHistory(history.slice(0, -1)); } };
  const copyLast = () => {
    setHistory((hs) => [...hs, draft]);
    let added = 0;
    const n = { ...draft };
    Object.entries(s.lastWeek).forEach(([k, v]) => { const [d, h] = k.split('-').map(Number); if (!n[k] && !classAt(s.classes, d, h)) { n[k] = v; added++; } });
    setDraft(n);
    toast(added ? `Copied ${added} hours from last week. Undo can reverse it.` : 'Nothing to copy: those hours are already marked.');
  };
  const save = () => {
    update((d) => { d.week = draft; d.lastWeek = { ...d.lastWeek }; });
    draftKeep = null;
    setHistory([]);
    toast('Changes saved.');
  };
  const label = (m?: Mark) => (m === 'free' ? '✓' : m === 'np' ? '//' : '—');

  return (
    <>
      <LargeHeader title={t('myWeek')} bell={false} />
      <main className="screen">
        <p className="body muted">Choose a brush, then tap blocks to paint.</p>
        <div className="segmented outline" role="group" aria-label="Brush">
          <button aria-pressed={brush === 'free'} onClick={() => setBrush('free')}><Check size={20} className="primary-text" /> Free</button>
          <button aria-pressed={brush === 'np'} onClick={() => setBrush('np')}><CircleSlash size={20} style={{ color: 'var(--not-preferred)' }} /> Not preferred</button>
        </div>
        <p className="small muted">Selected brush: {brush === 'free' ? '✓ Free' : '// Not preferred'}</p>
        <div className="grid-card">
          <div className="wgrid" role="grid" aria-label="My week" onPointerMove={move}>
            <span className="tm">Time</span>
            {DAYS.map((d) => <span key={d} className="hd">{d}</span>)}
            {HOURS.map((h) => [
              <span key={`t${h}`} className="tm">{pad(h)}</span>,
              ...DAYS.map((d, di) => {
                const k = key(di, h);
                const c = classAt(s.classes, di, h);
                const m = draft[k];
                return (
                  <button key={k} data-k={k} className={`cell${c ? ' class' : m === 'free' ? ' free' : m === 'np' ? ' np' : ''}`}
                    onPointerDown={(e) => { e.preventDefault(); (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); start(k); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(k); painting.current = null; } }}
                    aria-label={`${d} ${hourLabel(h)}: ${c ? `class ${c.code}, busy` : m === 'free' ? 'free' : m === 'np' ? 'not preferred' : 'unmarked'}`}>
                    {c ? c.code : label(m)}
                  </button>
                );
              }),
            ])}
          </div>
        </div>
        <div className="legend"><span>✓ Free</span><span>// Not preferred</span><span>— Unmarked</span><span>Grey = class</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button className="btn secondary compact" disabled={!history.length} onClick={undo}>Undo</button>
          <button className="btn secondary compact" onClick={copyLast}>Copy last week</button>
        </div>
        <button className="btn primary block" disabled={!dirty} onClick={save}>Save</button>
        <p className={`caption ${dirty ? 'warning-text' : 'muted'}`} style={{ textAlign: 'center' }} role="status">
          {dirty ? 'Unsaved changes. Tap Save to share them with your groups.' : Object.keys(s.week).length ? 'Saved. Your groups see this week.' : 'Choose a brush to edit your week.'}
        </p>
      </main>
    </>
  );
}
