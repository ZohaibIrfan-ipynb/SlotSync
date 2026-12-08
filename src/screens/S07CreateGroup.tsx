import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy } from 'lucide-react';
import { useApp } from '../store';
import { COURSES, ME, slug, validName } from '../lib/model';
import { OfflineBanner, Qr, TopBar } from '../components/ui';

// S07 Create Group & Invite — name + course, then a link, QR code and WhatsApp share (finding F1: 81% use WhatsApp).
export default function CreateGroup() {
  const { s, update, online, toast } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [touched, setTouched] = useState(false);
  const [err, setErr] = useState(false);
  const [code] = useState(() => Math.random().toString(36).slice(2, 6));

  const clean = name.trim();
  const dup = s.groups.some((g) => g.name.toLowerCase() === clean.toLowerCase());
  const nameErr = !validName(clean, 1) ? 'Enter a group name (1–40 characters).' : dup ? `You already have a group called ${clean}.` : '';
  const ready = !nameErr && !!course;
  const blocked = err && !online;
  const link = `slotsync.app/j/${slug(clean)}-${code}`;

  const create = (share: boolean) => {
    setTouched(true);
    if (!ready) return;
    if (!online) { setErr(true); return; }
    const id = `${slug(clean)}-${code}`;
    update((d) => {
      d.groups.unshift({ id, name: clean, course, organizerId: ME, invite: link, createdAt: Date.now(),
        members: [{ id: ME, name: d.user?.name ?? 'Zohaib Irfan', responded: true, week: [] }] });
    });
    if (share) {
      const text = encodeURIComponent(`Join "${clean}" on SlotSync so we can find a time to meet: https://${link}`);
      window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
      toast(`${clean} created. Share the invite in WhatsApp.`);
    } else toast(`${clean} created.`);
    nav(`/groups/${id}`, { replace: true });
  };
  const copy = async () => {
    if (!ready) { setTouched(true); return; }
    try { await navigator.clipboard.writeText(`https://${link}`); toast('Invite link copied.'); }
    catch { toast('Couldn’t copy. Select the link and copy it by hand.'); }
  };

  return (
    <>
      <TopBar title="Create Group & Invite" bell={false} back="/groups" />
      <main className="screen">
        {err && !online && <OfflineBanner error text="Couldn’t create the invite link." sub="No connection. Your work is still here. Please try again." action="Retry" onRetry={() => create(false)} />}
        <div className="field">
          <label htmlFor="gname">Group name</label>
          <input id="gname" className={`input${touched && nameErr ? ' error' : ''}`} placeholder="e.g. HCI Project" maxLength={40} value={name}
            onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} aria-invalid={touched && !!nameErr} aria-describedby="gname-h" />
          <span id="gname-h" className={`hint${touched && nameErr ? ' error' : ''}`}>{touched && nameErr ? nameErr : `${clean.length}/40`}</span>
        </div>
        <div className="field">
          <label htmlFor="course">Course</label>
          <select id="course" className={`input${touched && !course ? ' error' : ''}`} value={course} onChange={(e) => setCourse(e.target.value)} aria-describedby="course-h">
            <option value="">Select course</option>
            {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {touched && !course && <span id="course-h" className="hint error">Choose the course this group is for.</span>}
        </div>
        {!blocked && <div className="field">
          <label>Invite link</label>
          <div className="row input" style={{ paddingRight: 4, background: 'var(--primary-tint)', borderColor: 'transparent' }}>
            <span className="grow small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ready ? link : 'Appears after you add a name and course'}</span>
            <button className="btn text" disabled={!ready} onClick={copy}><Copy size={18} /> Copy</button>
          </div>
        </div>}
        {ready && !blocked && (
          <div className="col" style={{ alignItems: 'center' }}>
            <Qr text={link} label={`QR code to join ${clean}`} />
            <p className="small muted">Scan to join {clean}</p>
          </div>
        )}
        <div className="spacer" />
        <button className="btn primary block" disabled={blocked} onClick={() => create(true)}>Share to WhatsApp</button>
        <button className="btn secondary block" onClick={() => create(false)}>Create without sharing</button>
      </main>
    </>
  );
}
