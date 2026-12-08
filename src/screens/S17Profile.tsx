import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../store';
import { validName } from '../lib/model';
import { Avatar, LargeHeader } from '../components/ui';

// S17 Profile — account, display name, groups, Settings, Help and Log out.
export default function Profile() {
  const { s, update, toast, t } = useApp();
  const nav = useNavigate();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(s.user?.name ?? '');
  const [touched, setTouched] = useState(false);
  const err = !validName(name) ? 'Enter 2–40 characters.' : '';
  const save = () => {
    setTouched(true);
    if (err) return;
    update((d) => { if (d.user) d.user.name = name.trim(); d.groups.forEach((g) => g.members.forEach((m) => { if (m.id === 'me') m.name = name.trim(); })); });
    toast('Name saved.');
  };
  const row = (label: string, to: string) => (
    <button key={to} className="card tap" onClick={() => nav(to)}><span className="grow title">{label}</span><ChevronRight className="chev flip" /></button>
  );
  return (
    <>
      <LargeHeader title={t('profile')} />
      <main className="screen">
        <div className="row">
          <span style={{ transform: 'scale(1.6)', margin: '0 16px 0 12px' }}><Avatar name={s.user?.name ?? '?'} filled /></span>
          <div className="grow">
            <p className="h3">{s.user?.name}</p>
            <p className="small muted">{s.user?.roll}</p>
            <button className="btn text" style={{ padding: 0, minHeight: 32 }} onClick={() => { nameRef.current?.focus(); nameRef.current?.scrollIntoView({ block: 'center' }); }}>{t('editName')}</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pname">{t('name')}</label>
          <div className="row" style={{ gap: 8 }}>
            <input id="pname" ref={nameRef} className={`input${touched && err ? ' error' : ''}`} value={name} maxLength={40}
              onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} aria-invalid={touched && !!err} />
            <button className="btn primary compact" disabled={name.trim() === s.user?.name} onClick={save}>{t('saveName')}</button>
          </div>
          {touched && err && <span className="hint error">{err}</span>}
        </div>
        <h2 className="section-label">{t('myGroups')}</h2>
        <div className="list">{s.groups.map((g) => row(g.name, `/groups/${g.id}`))}</div>
        <div className="list">{row(t('settings'), '/settings')}{row(t('help'), '/help')}</div>
        <button className="btn danger-text" onClick={() => { update((d) => { d.user = null; }); nav('/login', { replace: true }); }}>{t('logout')}</button>
      </main>
    </>
  );
}
