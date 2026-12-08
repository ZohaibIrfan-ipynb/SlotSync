import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { MiniWeek } from './parts';

const CARDS = [
  { title: 'Paint your free time', body: 'Drag across a weekly grid to mark when you are free.', sub: 'Mark your week at your own pace' },
  { title: 'Find time together', body: 'Compare your week with your group to see where free time overlaps.' },
  { title: 'Your week, your choice', body: 'Choose what you share before you get started.' },
];

// S02 Onboarding — three cards; Get Started stays disabled until consent is given (prevent errors).
export default function Onboarding() {
  const { update } = useApp();
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [agree, setAgree] = useState(false);
  const last = i === CARDS.length - 1;
  const c = CARDS[i];
  const finish = () => { update((d) => { d.onboarded = true; }); nav('/login'); };
  return (
    <main className="screen" style={{ paddingTop: 20 }}>
      <div className="row between">
        <span className="caption muted" style={{ letterSpacing: 1, fontWeight: 600 }}>GET STARTED</span>
        {!last ? <button className="btn text" onClick={() => setI(CARDS.length - 1)}>Skip</button> : <span className="caption muted" style={{ minHeight: 48, display: 'flex', alignItems: 'center' }}>3 OF 3</span>}
      </div>
      <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <MiniWeek title={i === 1 ? 'Group overlap' : 'My Week'} overlap={i === 1} />
        <div className="col">
          <h1 className="h2">{c.title}</h1>
          <p className="body muted">{c.body}</p>
          {c.sub && <p className="small muted">{c.sub}</p>}
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: 8 }} aria-hidden>
          {CARDS.map((_, j) => <span key={j} style={{ width: 8, height: 8, borderRadius: 4, background: j === i ? 'var(--primary)' : 'var(--border)' }} />)}
        </div>
        {last && (
          <label className="checkbox card" style={{ padding: '8px 12px' }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span className="small">I agree to the privacy &amp; consent terms</span>
          </label>
        )}
      </div>
      <div className="spacer" />
      {last && !agree && <p className="hint" style={{ textAlign: 'center' }}>Agree to the terms to continue.</p>}
      {!last
        ? <button className="btn primary block" onClick={() => setI(i + 1)}>Next</button>
        : <button className="btn primary block" disabled={!agree} onClick={finish}>Get Started</button>}
      <div className="row between">
        {i > 0 ? <button className="btn text" onClick={() => setI(i - 1)}>Back</button> : <span />}
        <span className="caption muted">Step {i + 1} of 3</span>
        <span style={{ width: 72 }} />
      </div>
    </main>
  );
}
