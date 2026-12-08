import { useState } from 'react';
import { Minus, Plus, Search } from 'lucide-react';
import { Empty, TopBar } from '../components/ui';

const FAQ = [
  { q: 'How do I mark my availability?', a: 'Open My Week and drag across the grid to mark when you are free. Choose the Not preferred brush for hours that work but are not ideal, then tap Save.' },
  { q: 'How does the heatmap work?', a: 'Each cell shows how many members are free out of the whole group, for example 3/4. Darker cells mean more people are free. Tap a cell to see who.' },
  { q: 'How do I invite my group?', a: 'Go to Groups, tap + New Group, add a name and course, then share the link to WhatsApp or let classmates scan the QR code.' },
  { q: 'Can I use the app offline?', a: 'You can see your last loaded activity offline. Voting, invites and room requests need a connection; the app tells you when one is missing.' },
  { q: 'How do I change the palette?', a: 'Profile → Settings → Colour-blind palette switches the heatmap to blue–orange. The counts stay printed in every cell.' },
  { q: 'Is my timetable private?', a: 'Group members only see whether you are free in each hour. Your class names stay on your phone.' },
];

// S19 Help & FAQ — searchable accordion (one answer open at a time) and a way to contact the team.
export default function Help() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(0);
  const words = q.trim().toLowerCase();
  const list = FAQ.map((f, i) => ({ ...f, i })).filter((f) => !words || `${f.q} ${f.a}`.toLowerCase().includes(words));
  return (
    <>
      <TopBar title="Help & FAQ" back="/profile" bell={false} />
      <main className="screen">
        <div className="col" style={{ gap: 2 }}><h1 className="h2">How can I help?</h1><p className="small muted">Find answers about planning with your group.</p></div>
        <div className="field">
          <label htmlFor="search" className="sr-only">Search help</label>
          <div className="row input" style={{ gap: 8 }}>
            <Search size={18} className="muted" aria-hidden />
            <input id="search" type="search" placeholder="Search help…" value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, outline: 0, background: 'transparent', flex: 1, minHeight: 44 }} />
          </div>
        </div>
        {list.length === 0 ? (
          <Empty text="No results" sub={`No results for "${q.trim()}". Try another word or contact the team.`}>
            <button className="btn primary" onClick={() => setQ('')}>Clear search</button>
          </Empty>
        ) : (
          <div className="list">
            {list.map((f) => {
              const isOpen = open === f.i || (!!words && list.length === 1);
              return (
                <div key={f.i} className="card" style={{ padding: '4px 16px' }}>
                  <button className="faq" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : f.i)}
                    style={{ all: 'unset', cursor: 'pointer', display: 'flex', width: '100%', alignItems: 'center', minHeight: 48, fontWeight: 600, gap: 8 }}>
                    <span className="grow">{f.q}</span>{isOpen ? <Minus size={20} className="primary-text" /> : <Plus size={20} className="primary-text" />}
                  </button>
                  {isOpen && <p className="small muted" style={{ paddingBottom: 12 }}>{f.a}</p>}
                </div>
              );
            })}
          </div>
        )}
        <p className="title">Still need a hand?</p>
        <a className="btn primary block" style={{ textDecoration: 'none' }} href="mailto:?subject=SlotSync%20help&body=Describe%20what%20you%20were%20trying%20to%20do%3A">Contact the team</a>
      </main>
    </>
  );
}
