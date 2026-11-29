import { computeStreak } from './streak';

const now = new Date('2026-03-10T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

describe('computeStreak', () => {
  it('is 0 without activity', () => {
    expect(computeStreak([], now)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(computeStreak([daysAgo(0), daysAgo(1), daysAgo(2), daysAgo(4)], now)).toBe(3);
  });

  it('keeps a streak that ended yesterday', () => {
    expect(computeStreak([daysAgo(1), daysAgo(2)], now)).toBe(2);
  });

  it('breaks after a missed day', () => {
    expect(computeStreak([daysAgo(2), daysAgo(3)], now)).toBe(0);
  });

  it('uses the student time zone', () => {
    const lateEvening = new Date('2026-03-09T22:30:00Z'); // 00:30 on 10 March in Israel (UTC+2)
    expect(computeStreak([lateEvening], new Date('2026-03-10T08:00:00Z'), 120)).toBe(1);
    expect(computeStreak([lateEvening], new Date('2026-03-11T08:00:00Z'), 120)).toBe(1);
    expect(computeStreak([lateEvening], new Date('2026-03-11T08:00:00Z'), 0)).toBe(0);
  });
});
