import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, CalendarDays, Home, Inbox, User, Users, WifiOff } from 'lucide-react';
import QRCode from 'qrcode';
import { useApp } from '../store';
import { step } from '../lib/model';

// ---------- navigation ----------
export function TopBar({ title, back, bell = true, onBack }: { title: string; back?: string | number; bell?: boolean; onBack?: () => void }) {
  const nav = useNavigate();
  const { s, t } = useApp();
  return (
    <header className="topbar">
      <button className="icon-btn" aria-label={t('back')} onClick={() => (onBack ? onBack() : typeof back === 'string' ? nav(back) : nav(-1))}>
        <ArrowLeft className="flip" size={26} />
      </button>
      <h1 className="title">{title}</h1>
      {bell && <BellButton unread={s.notes.length > 0} />}
    </header>
  );
}

export function LargeHeader({ title, bell = true }: { title: string; bell?: boolean }) {
  const { s } = useApp();
  return (
    <header className="topbar large">
      <h1 className="title">{title}</h1>
      {bell && <BellButton unread={s.notes.length > 0} />}
    </header>
  );
}

function BellButton({ unread }: { unread: boolean }) {
  const nav = useNavigate();
  const { t } = useApp();
  return (
    <button className="icon-btn" aria-label={`${t('bell')}${unread ? ' (unread)' : ''}`} onClick={() => nav('/notifications')}>
      <Bell size={26} />
      {unread && <span className="dot" />}
    </button>
  );
}

export function BottomNav() {
  const { t } = useApp();
  const { pathname } = useLocation();
  // Group sub-screens (heatmap, vote, meeting, room) keep the Groups tab highlighted.
  const groupsArea = pathname.startsWith('/groups') || pathname.startsWith('/meeting');
  const items = [
    { to: '/home', label: t('home'), Icon: Home },
    { to: '/groups', label: t('groups'), Icon: Users },
    { to: '/week', label: t('myWeek'), Icon: CalendarDays },
    { to: '/profile', label: t('profile'), Icon: User },
  ];
  return (
    <nav className="bottomnav" aria-label="Main">
      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive || (to === '/groups' && groupsArea) || (to === '/profile' && ['/settings', '/help'].includes(pathname)) ? 'active' : '')}>
          <Icon size={26} aria-hidden />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

// ---------- controls ----------
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className="switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}

export function Dialog({ title, children, actions, onClose, sheet }: { title: string; children?: ReactNode; actions: ReactNode; onClose: () => void; sheet?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    ref.current?.querySelector<HTMLElement>('input, button')?.focus();
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className={`scrim${sheet ? ' sheet' : ''}`} onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={(e) => e.stopPropagation()}>
        <h2 className="h2">{title}</h2>
        {children}
        <div className="actions">{actions}</div>
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts, dismiss } = useApp();
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {toasts.map((x) => (
        <div className="toast" key={x.id}>
          <span className="grow">{x.text}</span>
          {x.action && <button onClick={() => { x.action!.run(); dismiss(x.id); }}>{x.action.label}</button>}
        </div>
      ))}
    </div>
  );
}

// ---------- feedback ----------
export function Empty({ text, sub, children }: { text: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="card empty">
      <div className="ico"><Inbox size={30} /></div>
      <p className="body">{text}</p>
      {sub && <p className="small muted">{sub}</p>}
      {children}
    </div>
  );
}

export function OfflineBanner({ onRetry, text, sub, action, error }: { onRetry: () => void; text?: string; sub?: string; action?: string; error?: boolean }) {
  const { t } = useApp();
  return (
    <div className={`banner${error ? ' error' : ''}`} role="alert">
      <WifiOff size={24} aria-hidden className={error ? 'danger-text' : 'muted'} />
      <div className="grow">
        <p className="body">{text ?? t('offline')}</p>
        <p className="small muted">{sub ?? t('offlineSub')}</p>
      </div>
      <button className="btn secondary" onClick={onRetry}>{action ?? t('reconnect')}</button>
    </div>
  );
}

export function Loading({ text }: { text: string }) {
  return (
    <div className="card row" role="status" style={{ border: 0 }}>
      <div className="spinner" aria-hidden />
      <p className="body muted">{text}</p>
    </div>
  );
}

// ---------- heatmap colours (Figma heatmap scales) ----------
const BLUE = ['#EFF3FF', '#BDD7E7', '#6BAED6', '#3182BD', '#08519C'];
const CB = ['#0072B2', '#83BCD9', '#F7F7F7', '#F0BC7B', '#D55E00'];
export function heatStyle(count: number, n: number, cb: boolean) {
  const i = step(count, n);
  const bg = (cb ? CB : BLUE)[i];
  const light = cb ? i === 0 : i === 4;
  return { background: bg, color: light ? '#FFFFFF' : '#17213B', borderColor: bg };
}
export const paletteSwatches = (cb: boolean) => (cb ? CB : BLUE).map((bg, i) => ({ bg, label: String(i * 5), color: (cb ? i === 0 : i === 4) ? '#fff' : '#17213B' }));

export function Qr({ text, label }: { text: string; label: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => { QRCode.toString(`https://${text}`, { type: 'svg', margin: 0, color: { dark: '#17213B', light: '#FFFFFF' } }).then(setSvg); }, [text]);
  return <div className="qr" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function Avatar({ name, filled }: { name: string; filled?: boolean }) {
  const ini = name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return <span className={`avatar${filled ? ' filled' : ''}`} aria-hidden>{ini}</span>;
}
