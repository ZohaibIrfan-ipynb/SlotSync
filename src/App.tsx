import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './store';
import { BottomNav, Toasts } from './components/ui';
import Splash from './screens/S01Splash';
import Onboarding from './screens/S02Onboarding';
import Login from './screens/S03Login';
import TimetableSetup from './screens/S04TimetableSetup';
import HomeScreen from './screens/S05Home';
import Groups from './screens/S06Groups';
import CreateGroup from './screens/S07CreateGroup';
import GroupDetail from './screens/S08GroupDetail';
import Heatmap from './screens/S09Heatmap';
import BestSlots from './screens/S10BestSlots';
import ProposeVote from './screens/S11ProposeVote';
import MeetingDetail from './screens/S12Meeting';
import StudyRoom from './screens/S13StudyRoom';
import MyWeek from './screens/S14MyWeek';
import ImportTimetable from './screens/S15Import';
import Notifications from './screens/S16Notifications';
import Profile from './screens/S17Profile';
import Settings from './screens/S18Settings';
import Help from './screens/S19Help';

// Screens without the bottom tab bar (first-run flow and focused forms), as in the Figma file.
const NO_NAV = ['/', '/onboarding', '/login', '/setup', '/import', '/groups/new'];

function Shell() {
  const { s } = useApp();
  const { pathname } = useLocation();
  const publicRoute = ['/', '/onboarding', '/login'].includes(pathname);
  if (!s.user && !publicRoute) return <Navigate to="/" replace />;
  return (
    <div className="device" dir={s.settings.lang === 'ur' ? 'rtl' : 'ltr'}>
      <Outlet />
      {!NO_NAV.includes(pathname) && <BottomNav />}
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Splash />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/login" element={<Login />} />
            <Route path="/setup" element={<TimetableSetup />} />
            <Route path="/import" element={<ImportTimetable />} />
            <Route path="/home" element={<HomeScreen />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/groups/new" element={<CreateGroup />} />
            <Route path="/groups/:id" element={<GroupDetail />} />
            <Route path="/groups/:id/heatmap" element={<Heatmap />} />
            <Route path="/groups/:id/slots" element={<BestSlots />} />
            <Route path="/groups/:id/vote" element={<ProposeVote />} />
            <Route path="/meeting/:id" element={<MeetingDetail />} />
            <Route path="/meeting/:id/room" element={<StudyRoom />} />
            <Route path="/week" element={<MyWeek />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/help" element={<Help />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
