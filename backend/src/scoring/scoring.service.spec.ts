import { ScoringService } from './scoring.service';

describe('ScoringService', () => {
  const scoring = new ScoringService();

  it.each([
    [0, 0],
    [59, 0],
    [60, 1],
    [79, 1],
    [80, 2],
    [94, 2],
    [95, 3],
    [100, 3],
  ])('gives the right stars for %i %%', (score, stars) => {
    expect(scoring.starsFor(score)).toBe(stars);
  });

  it('averages exercise scores and counts missing exercises as 0', () => {
    const scores = new Map([
      ['a', 100],
      ['b', 50],
    ]);
    expect(scoring.lessonScore(['a', 'b', 'c'], scores)).toBe(50);
  });

  it('returns 0 for a lesson without exercises', () => {
    expect(scoring.lessonScore([], new Map())).toBe(0);
  });

  it('clamps out-of-range scores', () => {
    expect(scoring.clamp(140)).toBe(100);
    expect(scoring.clamp(-3)).toBe(0);
    expect(scoring.clamp(Number.NaN)).toBe(0);
    expect(scoring.clamp(66.6)).toBe(67);
  });
});
