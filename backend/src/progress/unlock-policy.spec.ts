import { StageStructure, UnlockPolicy } from './unlock-policy';

const stages: StageStructure[] = [
  { id: 'letters', order: 1, unlockAfterStage: null, lessons: [{ id: 'l1', order: 1 }, { id: 'l2', order: 2 }] },
  { id: 'reading', order: 2, unlockAfterStage: 1, lessons: [{ id: 'r1', order: 1 }] },
  { id: 'vocabulary', order: 3, unlockAfterStage: 2, lessons: [{ id: 'v1', order: 1 }, { id: 'v2', order: 2 }] },
  { id: 'sentences', order: 4, unlockAfterStage: 2, lessons: [{ id: 's1', order: 1 }] },
];

describe('UnlockPolicy', () => {
  const policy = new UnlockPolicy();

  it('opens only the first lesson for a new student', () => {
    const state = policy.compute(stages, new Map());
    expect([...state.lessonIds]).toEqual(['l1']);
    expect([...state.stageIds]).toEqual(['letters']);
  });

  it('opens the next lesson at 80 % but not at 79 %', () => {
    expect(policy.compute(stages, new Map([['l1', 79]])).lessonIds.has('l2')).toBe(false);
    expect(policy.compute(stages, new Map([['l1', 80]])).lessonIds.has('l2')).toBe(true);
  });

  it('opens the next stage once every lesson of the stage is passed', () => {
    const state = policy.compute(stages, new Map([['l1', 90], ['l2', 85]]));
    expect(state.stageIds.has('reading')).toBe(true);
    expect(state.lessonIds.has('r1')).toBe(true);
    expect(state.stageIds.has('vocabulary')).toBe(false);
  });

  it('opens the parallel stages together after the reading stage', () => {
    const state = policy.compute(stages, new Map([['l1', 90], ['l2', 85], ['r1', 80]]));
    expect(state.lessonIds.has('v1')).toBe(true);
    expect(state.lessonIds.has('s1')).toBe(true);
    expect(state.lessonIds.has('v2')).toBe(false);
  });

  it('does not unlock the following lesson when an earlier one fails, even if later ones have scores', () => {
    const state = policy.compute(stages, new Map([['l1', 50], ['l2', 100]]));
    expect(state.lessonIds.has('l2')).toBe(false);
  });
});
