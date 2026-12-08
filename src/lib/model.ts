// Data model, seed data and the pure scheduling logic (no React here, so it can be unit-tested).

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const HOURS = [8, 9, 10, 11, 12, 13, 14, 15];

export type Mark = 'free' | 'np';
export type Week = Record<string, Mark>; // key "d-h", e.g. "2-10" = Wed 10:00
export const key = (d: number, h: number) => `${d}-${h}`;
export const parseKey = (k: string) => k.split('-').map(Number) as [number, number];
export const pad = (n: number) => String(n).padStart(2, '0');
export const hourLabel = (h: number) => `${pad(h)}:00`;
export const slotLabel = (d: number, h: number, len = 1) => `${DAYS[d]} ${pad(h)}:00–${pad(h + len)}:00`;

export interface ClassBlock { id: string; day: number; hour: number; code: string }
export interface Member { id: string; name: string; responded: boolean; week: string[] } // week = free keys
export interface Group {
  id: string; name: string; course: string; organizerId: string; members: Member[]; invite: string; createdAt: number;
}
export interface VoteSlot { day: number; hour: number; len: number; voters: string[] }
export interface Vote { groupId: string; slots: VoteSlot[]; status: 'open' | 'confirmed'; chosen?: number; proposedAt: number }
export interface Meeting {
  id: string; groupId: string; day: number; hour: number; len: number; status: 'confirmed' | 'cancelled';
  room?: { name: string; seats: number; status: 'requested' }; votes: number;
}
export interface Note { id: string; kind: 'vote' | 'reminder' | 'activity' | 'closed'; groupId: string; title: string; body: string; at: number; to: string }
export interface Settings { dark: boolean; cb: boolean; lang: 'en' | 'ur'; voteReq: boolean; reminders: boolean; offline: boolean; homeLayout: 'mix' | 'A' | 'B' }
export interface User { phone: string; name: string; roll: string }
export interface State {
  version: number;
  onboarded: boolean;
  user: User | null;
  savedLogin: boolean; // a device that has signed in once can use fingerprint
  setupDone: boolean;
  classes: ClassBlock[];
  week: Week; // the signed-in user's availability
  lastWeek: Week;
  groups: Group[];
  votes: Vote[];
  meetings: Meeting[];
  notes: Note[];
  muted: string[];
  settings: Settings;
}

export const ME = 'me';
export const COURSES = [
  'CS3014 · Human-Computer Interaction',
  'CS3012 · Database Systems',
  'CS2006 · Operating Systems',
  'AI2002 · Artificial Intelligence',
  'MG2011 · Entrepreneurship',
];

// ---------- the Figma S09 heatmap, reproduced from real per-member data ----------
// Counts per hour (rows 08–15) and day (Mon–Fri), exactly as drawn in Figma.
const HCI_COUNTS = [
  [0, 1, 0, 0, 1],
  [1, 2, 1, 2, 0],
  [2, 1, 4, 2, 1],
  [1, 2, 3, 1, 4],
  [0, 2, 1, 0, 2],
  [2, 3, 2, 1, 0],
  [1, 0, 2, 3, 1],
  [0, 1, 1, 2, 3],
];
// The signed-in user's seeded week (Zohaib). Must include every 4/4 cell and Fri 15:00.
const MY_FREE = ['2-10', '4-11', '4-15', '2-11', '1-13', '3-14', '0-10', '0-13', '4-12'];
const MY_NP = ['0-8', '3-8'];

function hciMemberWeeks(): Record<string, string[]> {
  const ids = ['sana', 'mahad', 'ali'];
  const out: Record<string, string[]> = { sana: [], mahad: [], ali: [] };
  let rot = 0;
  HOURS.forEach((h, hi) => DAYS.forEach((_, d) => {
    const k = key(d, h);
    const need = HCI_COUNTS[hi][d] - (MY_FREE.includes(k) ? 1 : 0);
    const order = k === '4-15' ? ['sana', 'mahad', 'ali'] : [0, 1, 2].map((i) => ids[(i + rot) % 3]);
    order.slice(0, need).forEach((m) => out[m].push(k));
    rot++;
  }));
  return out;
}

// Small deterministic generator for the other groups' sample weeks.
function sampleWeek(seed: number, density: number): string[] {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const out: string[] = [];
  HOURS.forEach((h) => DAYS.forEach((_, d) => { if (rnd() < density) out.push(key(d, h)); }));
  return out;
}

const T0 = Date.UTC(2026, 11, 7, 9, 0); // fixed "now" for seed timestamps
const min = 60_000;

export function seed(): State {
  const w = hciMemberWeeks();
  const week: Week = {};
  MY_FREE.forEach((k) => (week[k] = 'free'));
  MY_NP.forEach((k) => (week[k] = 'np'));
  const me = (responded = true): Member => ({ id: ME, name: 'Zohaib Irfan', responded, week: [] });
  return {
    version: 3,
    onboarded: false,
    user: null,
    savedLogin: false,
    setupDone: false,
    classes: [
      { id: 'c1', day: 0, hour: 9, code: 'CS3014' },
      { id: 'c2', day: 1, hour: 11, code: 'CS3012' },
      { id: 'c3', day: 2, hour: 14, code: 'MG2011' },
    ],
    week,
    lastWeek: { '0-10': 'free', '0-11': 'free', '2-10': 'free', '2-11': 'free', '4-11': 'free', '4-12': 'free', '1-13': 'free', '3-14': 'free', '3-15': 'free' },
    groups: [
      {
        id: 'hci', name: 'HCI Project', course: COURSES[0], organizerId: ME, invite: 'slotsync.app/j/hci-7Kq2', createdAt: T0 - 9 * 1440 * min,
        members: [me(), { id: 'sana', name: 'Sana Ahmed', responded: true, week: w.sana }, { id: 'mahad', name: 'Mahad Khan', responded: true, week: w.mahad }, { id: 'ali', name: 'Ali Raza', responded: true, week: w.ali }],
      },
      {
        id: 'db', name: 'DB Project', course: COURSES[1], organizerId: 'hira', invite: 'slotsync.app/j/db-3Rm8', createdAt: T0 - 7 * 1440 * min,
        members: [me(), { id: 'hira', name: 'Hira Malik', responded: true, week: sampleWeek(11, 0.45) }, { id: 'usman', name: 'Usman Tariq', responded: true, week: sampleWeek(23, 0.45) }],
      },
      {
        id: 'os', name: 'OS Lab Group', course: COURSES[2], organizerId: 'fatima', invite: 'slotsync.app/j/os-9Pz4', createdAt: T0 - 3 * 1440 * min,
        members: [me(), { id: 'fatima', name: 'Fatima Zahid', responded: false, week: [] }, { id: 'hamza', name: 'Hamza Ali', responded: false, week: [] }, { id: 'saad', name: 'Saad Khan', responded: false, week: [] }],
      },
      {
        id: 'ai', name: 'AI Lab Group', course: COURSES[3], organizerId: 'ayesha', invite: 'slotsync.app/j/ai-2Wd6', createdAt: T0 - 5 * 1440 * min,
        members: [me(), { id: 'ayesha', name: 'Ayesha Noor', responded: true, week: sampleWeek(37, 0.5) }, { id: 'bilal', name: 'Bilal Shah', responded: false, week: [] }],
      },
    ],
    votes: [
      { groupId: 'db', status: 'open', proposedAt: T0 - 5 * min, slots: [
        { day: 1, hour: 14, len: 1, voters: ['hira', 'usman'] },
        { day: 3, hour: 10, len: 1, voters: ['hira'] },
        { day: 4, hour: 9, len: 1, voters: ['usman'] },
      ] },
    ],
    meetings: [
      { id: 'm-ai', groupId: 'ai', day: 3, hour: 14, len: 1, status: 'confirmed', votes: 3, room: { name: 'R-12', seats: 6, status: 'requested' } },
    ],
    notes: [
      { id: 'n1', kind: 'vote', groupId: 'db', title: 'Vote needed · DB Project', body: '3 slots proposed', at: T0 - 5 * min, to: '/groups/db/vote' },
      { id: 'n2', kind: 'reminder', groupId: 'ai', title: 'Reminder · AI Lab Group', body: 'Thu 14:00 · Room R-12 · reminder 30 min before', at: T0 - 20 * min, to: '/meeting/m-ai' },
      { id: 'n3', kind: 'activity', groupId: 'os', title: 'Muqarab joined OS Lab Group', body: 'Invited by Fatima Zahid', at: T0 - 60 * min, to: '/groups/os' },
      { id: 'n4', kind: 'closed', groupId: 'ai', title: 'Vote closed · AI Lab Group', body: 'Thu 14:00–15:00 confirmed', at: T0 - 26 * 60 * min, to: '/meeting/m-ai' },
    ],
    muted: [],
    settings: { dark: false, cb: false, lang: 'en', voteReq: true, reminders: true, offline: false, homeLayout: 'mix' },
  };
}

// ---------- scheduling logic ----------
export const classAt = (classes: ClassBlock[], d: number, h: number) => classes.find((c) => c.day === d && c.hour === h);

/** The free member ids for every hour of a group, using the live week of the signed-in user. */
export function freeMap(g: Group, myWeek: Week, classes: ClassBlock[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  HOURS.forEach((h) => DAYS.forEach((_, d) => {
    const k = key(d, h);
    out[k] = g.members.filter((m) => (m.id === ME ? myWeek[k] === 'free' && !classAt(classes, d, h) : m.responded && m.week.includes(k))).map((m) => m.id);
  }));
  return out;
}

export function responded(g: Group, myWeek: Week): number {
  return g.members.filter((m) => (m.id === ME ? Object.values(myWeek).some((v) => v === 'free') : m.responded)).length;
}

/** Heat step 0–4 for a count out of n members. */
export const step = (count: number, n: number) => (n ? Math.round((count / n) * 4) : 0);

export interface Suggestion { day: number; hour: number; len: number; count: number }
/** Best start times: a slot's score is the lowest attendance across its hours. */
export function bestSlots(free: Record<string, string[]>, n: number, len: number, allFree: boolean): Suggestion[] {
  const out: Suggestion[] = [];
  DAYS.forEach((_, d) => HOURS.forEach((h) => {
    if (h + len - 1 > HOURS[HOURS.length - 1]) return;
    let count = Infinity;
    for (let i = 0; i < len; i++) count = Math.min(count, free[key(d, h + i)].length);
    const enough = allFree ? count === n : count >= Math.ceil(n / 2);
    if (enough && count > 0) out.push({ day: d, hour: h, len, count });
  }));
  out.sort((a, b) => b.count - a.count || a.day - b.day || a.hour - b.hour);
  return out.slice(0, 3);
}

export function tally(v: Vote) {
  const counts = v.slots.map((s) => s.voters.length);
  const max = Math.max(...counts);
  const leaders = counts.map((c, i) => (c === max && max > 0 ? i : -1)).filter((i) => i >= 0);
  return { counts, max, leaders, tied: leaders.length > 1 };
}

// ---------- calendar files ----------
/** Reads weekly class times from an .ics file. Returns null when the file is not a calendar. */
export function parseIcs(text: string): ClassBlock[] | null {
  if (!/BEGIN:VCALENDAR/.test(text)) return null;
  const out: ClassBlock[] = [];
  const events = text.split('BEGIN:VEVENT').slice(1);
  events.forEach((ev, i) => {
    const get = (name: string) => ev.match(new RegExp(`^${name}[^:\\n]*:(.*)$`, 'm'))?.[1]?.trim();
    const start = get('DTSTART');
    const end = get('DTEND');
    const summary = get('SUMMARY') || 'Class';
    const m = start?.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
    if (!m) return;
    const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    const d = (date.getUTCDay() + 6) % 7; // Mon = 0
    const h = +m[4];
    if (d > 4) return;
    const e = end?.match(/T(\d{2})(\d{2})/);
    const endH = e ? +e[1] + (+e[2] > 0 ? 1 : 0) : h + 1;
    for (let hh = h; hh < Math.max(endH, h + 1); hh++) {
      if (HOURS.includes(hh)) out.push({ id: `ics${i}-${hh}`, day: d, hour: hh, code: summary.split(/[\s—-]/)[0].slice(0, 8) });
    }
  });
  return out;
}

export const SAMPLE_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//FAST-NUCES//Timetable//EN
BEGIN:VEVENT
SUMMARY:CS3014 Human-Computer Interaction
DTSTART:20261207T090000
DTEND:20261207T100000
RRULE:FREQ=WEEKLY
END:VEVENT
BEGIN:VEVENT
SUMMARY:CS3012 Database Systems
DTSTART:20261208T110000
DTEND:20261208T123000
RRULE:FREQ=WEEKLY
END:VEVENT
BEGIN:VEVENT
SUMMARY:MG2011 Entrepreneurship
DTSTART:20261209T140000
DTEND:20261209T150000
RRULE:FREQ=WEEKLY
END:VEVENT
END:VCALENDAR
`;

/** Builds an .ics file for a meeting so it can be added to the phone calendar (FR-21). */
export function meetingIcs(m: Meeting, groupName: string): string {
  // Next occurrence of that weekday from 7 Dec 2026 (a Monday).
  const base = new Date(Date.UTC(2026, 11, 7 + m.day));
  const ymd = `${base.getUTCFullYear()}${pad(base.getUTCMonth() + 1)}${pad(base.getUTCDate())}`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SlotSync//EN', 'BEGIN:VEVENT',
    `UID:${m.id}@slotsync.app`, `SUMMARY:${groupName} meeting`,
    `DTSTART:${ymd}T${pad(m.hour)}0000`, `DTEND:${ymd}T${pad(m.hour + m.len)}0000`,
    m.room ? `LOCATION:Room ${m.room.name} (requested)` : '',
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Meeting in 30 minutes', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');
}

export const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
export function ago(at: number, now: number): string {
  const m = Math.max(1, Math.round((now - at) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

// ---------- validation shared by the screens ----------
export const validPhone = (digits: string) => /^3\d{9}$/.test(digits);
export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const validName = (s: string, minLen = 2) => s.trim().length >= minLen && s.trim().length <= 40;

/** "Mon 09:00–10:00 · CS3014" lines, joining back-to-back hours of the same class. */
export function classLines(classes: ClassBlock[]): string[] {
  const sorted = [...classes].sort((a, b) => a.day - b.day || a.hour - b.hour);
  const out: { d: number; h: number; len: number; code: string }[] = [];
  sorted.forEach((c) => {
    const last = out[out.length - 1];
    if (last && last.d === c.day && last.code === c.code && last.h + last.len === c.hour) last.len++;
    else out.push({ d: c.day, h: c.hour, len: 1, code: c.code });
  });
  return out.map((x) => `${slotLabel(x.d, x.h, x.len)} · ${x.code}`);
}

export const groupOf = (s: State, id: string) => s.groups.find((g) => g.id === id);
export const openVoteNeedingMe = (s: State) => s.votes.filter((v) => v.status === 'open' && groupOf(s, v.groupId) && !v.slots.some((x) => x.voters.includes(ME)));
export function nextMeeting(s: State): Meeting | undefined {
  return s.meetings.filter((m) => m.status === 'confirmed' && groupOf(s, m.groupId)).sort((a, b) => a.day - b.day || a.hour - b.hour)[0];
}
export const meetingWhen = (m: Meeting) => `${DAY_FULL[m.day]} ${pad(m.hour)}:00–${pad(m.hour + m.len)}:00`;
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 16) || 'group';
