import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fingerprint } from 'lucide-react';
import { useApp } from '../store';
import { validEmail, validPhone } from '../lib/model';
import { OfflineBanner } from '../components/ui';

export const DEMO_CODE = '123456'; // no SMS service in the front-end build; the code is shown on screen

// S03 Login / Sign-up — phone (or email) plus a six-digit code; fingerprint for a device that has signed in before.
export default function Login() {
  const { s, update, online, toast } = useApp();
  const nav = useNavigate();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [netErr, setNetErr] = useState(false);
  const [fpMsg, setFpMsg] = useState('');
  const codeRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  const digits = phone.replace(/\D/g, '');
  const idOk = mode === 'phone' ? validPhone(digits) : validEmail(email);
  const idErr = touched && !idOk ? (mode === 'phone' ? 'Enter 10 digits after +92, starting with 3 (e.g. 300 1234567).' : 'Enter an email like name@nu.edu.pk.') : '';
  const full = code;

  const send = () => {
    setTouched(true);
    if (!idOk) return;
    if (!online) { setNetErr(true); return; }
    setNetErr(false); setSent(true); setCode(''); setCodeErr('');
    toast(`Code sent. Demo code: ${DEMO_CODE}`);
    window.setTimeout(() => codeRef.current?.focus(), 50);
  };
  const signIn = (how: string) => {
    update((d) => { d.user = { phone: mode === 'phone' ? `+92${digits}` : email, name: d.user?.name ?? 'Zohaib Irfan', roll: '24F-0741 Section 5D' }; d.savedLogin = true; });
    toast(how);
    nav(s.setupDone ? '/home' : '/setup', { replace: true });
  };
  const verify = () => {
    if (!online) { setNetErr(true); return; }
    if (full !== DEMO_CODE) { setCodeErr('That code is not right. Check the SMS and try again.'); return; }
    signIn('Signed in.');
  };

  return (
    <main className="screen" style={{ paddingTop: 32 }}>
      <div className="col">
        <h1 className="h1">Login/Sign Up</h1>
        <p className="body muted">{mode === 'phone' ? 'Continue with your phone number.' : 'Continue with your university email.'}</p>
      </div>
      {netErr && <OfflineBanner error text="No connection." sub="Check your internet and try again. Nothing was sent." action="Retry" onRetry={() => (sent ? verify() : send())} />}
      {mode === 'phone' ? (
        <div className="field">
          <label htmlFor="phone">Phone Number</label>
          <div className="row" style={{ gap: 8 }}>
            <span className="input" style={{ width: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden>+92</span>
            <input id="phone" className={`input${idErr ? ' error' : ''}`} inputMode="numeric" autoComplete="tel-national" placeholder="3_ _ _ _ _ _ _ _ _"
              value={phone} maxLength={12} onChange={(e) => { setPhone(e.target.value); setSent(false); }} onBlur={() => phone && setTouched(true)}
              aria-invalid={!!idErr} aria-describedby="id-hint" />
          </div>
          <span id="id-hint" className={`hint${idErr ? ' error' : ''}`}>{idErr || 'We send a 6-digit code by SMS.'}</span>
        </div>
      ) : (
        <div className="field">
          <label htmlFor="email">University email</label>
          <input id="email" type="email" className={`input${idErr ? ' error' : ''}`} autoComplete="email" placeholder="name@nu.edu.pk"
            value={email} onChange={(e) => { setEmail(e.target.value); setSent(false); }} onBlur={() => email && setTouched(true)} aria-invalid={!!idErr} aria-describedby="id-hint" />
          <span id="id-hint" className={`hint${idErr ? ' error' : ''}`}>{idErr || 'We email you a 6-digit code.'}</span>
        </div>
      )}
      <button className="btn primary block" onClick={send}>{sent ? 'Send again' : 'Send OTP'}</button>

      <div className="field">
        <label id="code-label">Verification code</label>
        <div className="otp" style={{ position: 'relative' }} onClick={() => codeRef.current?.focus()}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const active = focused && sent && (i === Math.min(code.length, 5));
            return (
              <span key={i} aria-hidden className={`input${codeErr ? ' error' : ''}`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, borderColor: active ? 'var(--primary)' : undefined, opacity: sent ? 1 : 0.6 }}>
                {code[i] ?? <span className="muted">—</span>}
              </span>
            );
          })}
          <input ref={codeRef} aria-labelledby="code-label" inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={!sent}
            value={code} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setCodeErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && code.length === 6) verify(); }}
            style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', fontSize: 16, cursor: sent ? 'text' : 'not-allowed' }} />
        </div>
        <span className={`hint${codeErr ? ' error' : ''}`} role={codeErr ? 'alert' : undefined}>
          {codeErr || (sent ? `Enter the 6-digit code sent to your ${mode === 'phone' ? 'phone' : 'email'}. Demo code: ${DEMO_CODE}` : `Enter the 6-digit code sent to your ${mode === 'phone' ? 'phone' : 'email'}.`)}
        </span>
      </div>
      <button className="btn text" disabled={!sent} onClick={send}>Resend code</button>
      <p className="small muted" style={{ textAlign: 'center' }}>or</p>
      <button className="btn text" onClick={() => { setMode(mode === 'phone' ? 'email' : 'phone'); setTouched(false); setSent(false); }}>
        {mode === 'phone' ? 'Continue with email' : 'Continue with phone number'}
      </button>
      <button className="btn secondary block" onClick={() => (s.savedLogin ? signIn('Signed in with fingerprint.') : setFpMsg('Fingerprint sign-in works after your first sign-in on this phone.'))}>
        <Fingerprint size={22} /> Use fingerprint
      </button>
      {fpMsg && <p className="hint" role="alert">{fpMsg}</p>}
      <div className="spacer" />
      <button className="btn primary block" disabled={!sent || full.length !== 6} onClick={verify}>Verify &amp; continue</button>
      <button className="btn text" onClick={() => nav('/onboarding')}>Back</button>
    </main>
  );
}
