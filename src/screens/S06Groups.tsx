import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../store';
import { responded } from '../lib/model';
import { Empty, LargeHeader } from '../components/ui';

// S06 Groups — every group with its response progress; "+ New Group" is the one primary action.
export default function Groups() {
  const { s, t } = useApp();
  const nav = useNavigate();
  return (
    <>
      <LargeHeader title={t('groups')} />
      <main className="screen">
        {s.groups.length === 0 ? <Empty text="No groups yet." sub="Create a group and invite classmates with a link or QR code." /> : (
          <div className="list">
            {s.groups.map((g) => (
              <button key={g.id} className="card tap" onClick={() => nav(`/groups/${g.id}`)}>
                <span className="grow">
                  <span className="title" style={{ display: 'block' }}>{g.name}</span>
                  <span className="small muted">{responded(g, s.week)}/{g.members.length} {t('responded')}</span>
                </span>
                <ChevronRight className="chev flip" />
              </button>
            ))}
          </div>
        )}
        <div className="spacer" />
        <button className="btn primary block" onClick={() => nav('/groups/new')}>+ New Group</button>
      </main>
    </>
  );
}
