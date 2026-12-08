import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { MiniWeek } from './parts';

// S01 Splash — the loading state itself. Routes on: first run → S02, signed out → S03, first sign-in → S04, else S05.
export default function Splash() {
  const { s } = useApp();
  const nav = useNavigate();
  const [p, setP] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setP((x) => Math.min(100, x + 7)), 90);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (p < 100) return;
    const to = !s.onboarded ? '/onboarding' : !s.user ? '/login' : !s.setupDone ? '/setup' : '/home';
    const id = window.setTimeout(() => nav(to, { replace: true }), 150);
    return () => window.clearTimeout(id);
  }, [p, s, nav]);
  return (
    <main className="screen center" style={{ gap: 24, padding: 32 }}>
      <h1 className="h1" style={{ textAlign: 'center' }}>My Week</h1>
      <MiniWeek />
      <div className="col" style={{ alignItems: 'center' }}>
        <div className="progress splash-bar" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label="Loading">
          <div style={{ width: `${p}%` }} />
        </div>
        <p className="title">Loading</p>
        <p className="small muted">Preparing your week…</p>
      </div>
    </main>
  );
}
