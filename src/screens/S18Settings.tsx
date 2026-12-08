import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { Dialog, paletteSwatches, Switch, TopBar } from '../components/ui';

// S18 Settings — colour-blind palette (FR-24), dark mode, English/Urdu with right-to-left layout (FR-25), data deletion.
export default function Settings() {
  const { s, update, reset, toast, t } = useApp();
  const nav = useNavigate();
  const [del, setDel] = useState(false);
  const [typed, setTyped] = useState('');
  const [resetting, setResetting] = useState(false);
  const set = <K extends keyof typeof s.settings>(k: K, v: (typeof s.settings)[K]) => update((d) => { d.settings[k] = v; });
  const sw = paletteSwatches(s.settings.cb);
  const row = (label: string, on: boolean, fn: (v: boolean) => void, sub?: string) => (
    <div className="setting"><div className="grow"><p className="body ur-lh">{label}</p>{sub && <p className="caption muted">{sub}</p>}</div><Switch label={label} on={on} onChange={fn} /></div>
  );
  return (
    <>
      <TopBar title={t('settings')} back="/profile" />
      <main className="screen">
        <h2 className="section-label ur-lh">{t('appearance')}</h2>
        {row(t('cbPalette'), s.settings.cb, (v) => set('cb', v))}
        <p className="small muted ur-lh">{s.settings.cb ? t('cbSub') : t('cbDefault')}</p>
        <div className="swatches" aria-label="Heatmap palette preview">
          {sw.map((x) => <span key={x.bg} style={{ background: x.bg, color: x.color }}>{x.label}</span>)}
        </div>
        {row(t('darkMode'), s.settings.dark, (v) => set('dark', v))}
        <h2 className="section-label ur-lh">{t('language')}</h2>
        <div className="segmented" role="group" aria-label={t('language')}>
          <button aria-pressed={s.settings.lang === 'en'} onClick={() => set('lang', 'en')}>{t('english')}</button>
          <button aria-pressed={s.settings.lang === 'ur'} onClick={() => set('lang', 'ur')} style={{ fontFamily: 'var(--font-ur)' }}>{t('urdu')}</button>
        </div>
        <h2 className="section-label ur-lh">{t('notifications')}</h2>
        {row(t('voteRequests'), s.settings.voteReq, (v) => set('voteReq', v))}
        {row(t('reminders'), s.settings.reminders, (v) => set('reminders', v))}
        <h2 className="section-label ur-lh">{t('data')}</h2>
        <button className="btn danger-outline block" onClick={() => setDel(true)}>{t('deleteData')}</button>
        <p className="small muted ur-lh">{t('deleteHint')}</p>

        <h2 className="section-label">{t('demo')}</h2>
        <p className="caption muted">For the demo and usability tests only.</p>
        {row(t('simulateOffline'), s.settings.offline, (v) => set('offline', v), 'Shows the offline and no-connection states.')}
        <p className="small" style={{ fontWeight: 600 }}>{t('homeLayout')}</p>
        <div className="segmented" role="group" aria-label={t('homeLayout')}>
          {(['mix', 'A', 'B'] as const).map((k) => <button key={k} aria-pressed={s.settings.homeLayout === k} onClick={() => set('homeLayout', k)}>{k === 'mix' ? 'Chosen' : k}</button>)}
        </div>
        <button className="btn secondary block" onClick={() => setResetting(true)}>{t('resetDemo')}</button>
      </main>
      {del && (
        <Dialog title="Delete my data?" onClose={() => { setDel(false); setTyped(''); }}
          actions={<><button className="btn secondary" onClick={() => { setDel(false); setTyped(''); }}>Cancel</button>
            <button className="btn danger" disabled={typed !== 'DELETE'} onClick={() => { reset(); nav('/', { replace: true }); }}>Delete data</button></>}>
          <p className="body muted">This permanently deletes your personal data. This action cannot be undone.</p>
          <div className="field">
            <label htmlFor="confirm">Type DELETE to confirm</label>
            <input id="confirm" className="input" placeholder="Enter confirmation" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            {typed && typed !== 'DELETE' && <span className="hint">Type DELETE in capital letters.</span>}
          </div>
        </Dialog>
      )}
      {resetting && (
        <Dialog title="Reset demo data?" onClose={() => setResetting(false)}
          actions={<><button className="btn secondary" onClick={() => setResetting(false)}>Cancel</button>
            <button className="btn primary" onClick={() => { reset(); toast('Demo data reset.'); nav('/', { replace: true }); }}>Reset</button></>}>
          <p className="body muted">Groups, votes and your week go back to the sample data, and you start again from the first launch.</p>
        </Dialog>
      )}
    </>
  );
}
