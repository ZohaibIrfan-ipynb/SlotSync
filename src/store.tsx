import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { seed, type State } from './lib/model';
import { dict, type Key } from './i18n';

// All app data lives in one object, saved to localStorage (Section 7: local mock data, no back end).
const STORE_KEY = 'slotsync:v3';

function load(): State {
  // ?demo=1 starts signed in with the sample data (for the demo video and screenshots); &dark=1 adds dark mode.
  const q = new URLSearchParams(window.location.search);
  if (q.has('demo')) {
    const d = seed();
    d.onboarded = true; d.setupDone = true; d.savedLogin = true;
    d.user = { phone: '+923001234567', name: 'Zohaib Irfan', roll: '24F-0741 Section 5D' };
    d.settings.dark = q.get('dark') === '1';
    d.settings.cb = q.get('cb') === '1';
    if (q.get('lang') === 'ur') d.settings.lang = 'ur';
    localStorage.setItem(STORE_KEY, JSON.stringify(d)); // saved now, so a second read sees it
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    return d;
  }
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.version === seed().version) return s;
    }
  } catch { /* corrupted or blocked storage: start fresh */ }
  return seed();
}

export interface Toast { id: number; text: string; action?: { label: string; run: () => void }; ms: number }

interface Ctx {
  s: State;
  update: (fn: (d: State) => void) => void;
  reset: () => void;
  online: boolean;
  toast: (text: string, action?: Toast['action'], ms?: number) => void;
  toasts: Toast[];
  dismiss: (id: number) => void;
  t: (k: Key) => string;
  now: number;
}
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  const [netOnline, setNetOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => {
    const on = () => setNetOnline(true);
    const off = () => setNetOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = s.settings.dark ? 'dark' : 'light';
    document.documentElement.lang = s.settings.lang;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', s.settings.dark ? '#0C1425' : '#3B5BDB');
  }, [s.settings.dark, s.settings.lang]);

  const update = useCallback((fn: (d: State) => void) => {
    setS((prev) => { const d = structuredClone(prev); fn(d); return d; });
  }, []);
  const reset = useCallback(() => { localStorage.removeItem(STORE_KEY); setS(seed()); }, []);
  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);
  const toast = useCallback((text: string, action?: Toast['action'], ms = action ? 10_000 : 3_000) => {
    const id = nextId.current++;
    setToasts((ts) => [...ts.slice(-1), { id, text, action, ms }]);
    window.setTimeout(() => dismiss(id), ms);
  }, [dismiss]);
  const t = useCallback((k: Key) => dict[s.settings.lang][k] ?? dict.en[k] ?? k, [s.settings.lang]);

  const value = useMemo<Ctx>(() => ({
    s, update, reset, toast, toasts, dismiss, t,
    online: netOnline && !s.settings.offline,
    now: Date.UTC(2026, 11, 7, 9, 0),
  }), [s, update, reset, toast, toasts, dismiss, t, netOnline]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}

/** Shows a short loading state, as a real network call would. */
export function useFakeLoad(ms = 700, deps: unknown[] = []) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const id = window.setTimeout(() => setLoading(false), ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return loading;
}
