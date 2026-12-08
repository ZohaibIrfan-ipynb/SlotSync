import { describe, expect, it } from 'vitest';
import { seed, freeMap, HOURS, DAYS, key, bestSlots, parseIcs, SAMPLE_ICS, tally, validPhone, responded } from './model';

describe('seed data', () => {
  const s = seed();
  const hci = s.groups.find((g) => g.id === 'hci')!;
  const free = freeMap(hci, s.week, s.classes);
  it('reproduces the Figma S09 heatmap counts', () => {
    const rows = HOURS.map((h) => DAYS.map((_, d) => free[key(d, h)].length).join(' '));
    expect(rows).toEqual(['0 1 0 0 1', '1 2 1 2 0', '2 1 4 2 1', '1 2 3 1 4', '0 2 1 0 2', '2 3 2 1 0', '1 0 2 3 1', '0 1 1 2 3']);
  });
  it('names the three free members at Fri 15:00', () => {
    expect(free['4-15'].sort()).toEqual(['mahad', 'me', 'sana']);
  });
  it('ranks Wed 10:00 and Fri 11:00 first', () => {
    const b = bestSlots(free, 4, 1, false);
    expect(b.slice(0, 2).map((x) => `${x.day}-${x.hour}`)).toEqual(['2-10', '4-11']);
    expect(b[0].count).toBe(4);
  });
  it('finds no two-hour slot that everyone can make', () => {
    expect(bestSlots(free, 4, 2, true)).toEqual([]);
  });
  it('counts responses', () => {
    expect(responded(s.groups.find((g) => g.id === 'os')!, s.week)).toBe(1);
  });
});

describe('logic', () => {
  it('parses the sample timetable', () => {
    const c = parseIcs(SAMPLE_ICS)!;
    expect(c.map((x) => `${x.code} ${x.day}-${x.hour}`)).toEqual(['CS3014 0-9', 'CS3012 1-11', 'CS3012 1-12', 'MG2011 2-14']);
  });
  it('rejects a file that is not a calendar', () => {
    expect(parseIcs('hello')).toBeNull();
  });
  it('detects a tie', () => {
    const t = tally({ groupId: 'x', status: 'open', proposedAt: 0, slots: [
      { day: 0, hour: 9, len: 1, voters: ['a', 'b'] }, { day: 1, hour: 9, len: 1, voters: ['c', 'd'] }, { day: 2, hour: 9, len: 1, voters: ['e'] }] });
    expect(t.tied).toBe(true);
    expect(t.leaders).toEqual([0, 1]);
  });
  it('validates Pakistani mobile numbers', () => {
    expect(validPhone('3001234567')).toBe(true);
    expect(validPhone('300123456')).toBe(false);
    expect(validPhone('2001234567')).toBe(false);
  });
});
