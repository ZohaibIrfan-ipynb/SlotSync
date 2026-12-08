import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronRight, Users } from 'lucide-react';
import { useApp } from '../store';
import { ago, groupOf, meetingWhen, nextMeeting, openVoteNeedingMe, responded } from '../lib/model';
import { Empty, LargeHeader, OfflineBanner } from '../components/ui';

// S05 Home — chosen design: version A's separate sections (Section 3.4); version B's combined list when offline.
export default function HomeScreen() {
  const { s, update, online, toast, t, now } = useApp();
  const nav = useNavigate();
  const m = nextMeeting(s);
  const mg = m && groupOf(s, m.groupId);
  const votes = openVoteNeedingMe(s);
  const needing = s.groups.filter((g) => responded(g, s.week) < g.members.length);
  const layout = !online ? 'B' : s.settings.homeLayout;

  const reconnect = () => {
    if (s.settings.offline) { update((d) => { d.settings.offline = false; }); toast('Back online. Activity is up to date.'); }
    else toast('Still offline. Check Wi-Fi or mobile data.');
  };

  const meetingCard = m && mg ? (
    <button className="card tap" onClick={() => nav(`/meeting/${m.id}`)} style={{ display: 'block' }}>
      {layout === 'B' && <p className="small primary-text">{t('meeting')}</p>}
      <p className="title">{mg.name}</p>
      <p className="body">{meetingWhen(m)}</p>
      <p className="small muted">{m.room ? `Room ${m.room.name} (requested)` : 'No room requested'}</p>
      <p className="small muted">{mg.members.length} attending · reminder 30 min before</p>
    </button>
  ) : (
    <Empty text={t('noMeetings')}><button className="btn primary" onClick={() => nav('/groups')}>{t('browseGroups')}</button></Empty>
  );
  const voteCards = votes.map((v) => {
    const g = groupOf(s, v.groupId)!;
    return (
      <div className="card" key={v.groupId}>
        {layout === 'B' && <p className="small primary-text">{t('pendingVote')}</p>}
        <p className="title">Vote needed: {g.name}</p>
        <div className="row between" style={{ marginTop: 8 }}>
          <p className="small muted">{v.slots.length} slots proposed {ago(v.proposedAt, now)}</p>
          <button className="btn primary" onClick={() => nav(`/groups/${g.id}/vote`)}>{t('vote')}</button>
        </div>
      </div>
    );
  });

  return (
    <>
      <LargeHeader title={t('home')} />
      <main className="screen">
        {!online && <OfflineBanner onRetry={reconnect} />}
        {layout === 'A' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <button className="card tap" style={{ display: 'block' }} onClick={() => nav('/week')}><CalendarDays className="primary-text" /><p className="title">{t('myWeek')}</p><p className="small muted">Edit availability</p></button>
            <button className="card tap" style={{ display: 'block' }} onClick={() => nav('/groups')}><Users className="primary-text" /><p className="title">{t('groups')}</p><p className="small muted">View your groups</p></button>
          </div>
        )}
        {layout === 'B' ? (
          <>
            <h2 className="section-label">{t('meetingsVotes')}</h2>
            {meetingCard}
            {voteCards}
          </>
        ) : (
          <>
            <h2 className="section-label">{t('upcoming')}</h2>
            {meetingCard}
            {votes.length > 0 && <h2 className="section-label">{t('pendingVote')}</h2>}
            {voteCards}
          </>
        )}
        {needing.length > 0 && <h2 className="section-label">{t('needInput')}</h2>}
        <div className="list">
          {needing.map((g) => (
            <button key={g.id} className="card tap" onClick={() => nav(`/groups/${g.id}`)}>
              <span className="grow"><span className="title" style={{ display: 'block' }}>{g.name}</span><span className="small muted">{responded(g, s.week)}/{g.members.length} {t('responded')}</span></span>
              <ChevronRight className="chev flip" />
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
