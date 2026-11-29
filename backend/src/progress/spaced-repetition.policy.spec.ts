import { MAX_LEVEL, SpacedRepetitionPolicy } from './spaced-repetition.policy';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date('2026-01-10T10:00:00Z');

function daysUntil(date: Date): number {
  return (date.getTime() - now.getTime()) / DAY_MS;
}

describe('SpacedRepetitionPolicy', () => {
  const policy = new SpacedRepetitionPolicy();

  it('moves a new item up one level and reviews it tomorrow after a good answer', () => {
    const next = policy.next(0, 100, now);
    expect(next.level).toBe(1);
    expect(daysUntil(next.nextReviewAt)).toBe(1);
  });

  it('spaces reviews further apart as the level grows', () => {
    const intervals = [0, 1, 2, 3, 4, 5].map((level) => daysUntil(policy.next(level, 100, now).nextReviewAt));
    for (let i = 1; i < intervals.length; i++) expect(intervals[i]).toBeGreaterThan(intervals[i - 1]);
  });

  it('brings a failed item back right away and lowers its level', () => {
    const next = policy.next(3, 20, now);
    expect(next.level).toBe(1);
    expect(daysUntil(next.nextReviewAt)).toBe(0);
    expect(policy.next(1, 0, now)).toEqual({ level: 0, nextReviewAt: now });
  });

  it('keeps the level for an average answer', () => {
    expect(policy.next(2, 60, now).level).toBe(2);
  });

  it('never goes above the maximum level', () => {
    expect(policy.next(MAX_LEVEL, 100, now).level).toBe(MAX_LEVEL);
  });
});
