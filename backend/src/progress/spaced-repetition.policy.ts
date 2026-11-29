import { CORRECT_THRESHOLD } from '../scoring/scoring.constants';

/** Days before the next review, by mastery level. Level 0 = review right away. */
export const REVIEW_INTERVAL_DAYS = [0, 1, 2, 4, 7, 15, 30, 60] as const;
export const MAX_LEVEL = REVIEW_INTERVAL_DAYS.length - 1;
/** Below this score the item is considered forgotten. */
export const FAIL_THRESHOLD = 50;
/** Levels lost when an item is forgotten. */
const LEVELS_LOST_ON_FAIL = 2;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface MasteryState {
  level: number;
  nextReviewAt: Date;
}

/**
 * Spaced repetition: an item answered well goes up one level and comes back later and later;
 * an item answered badly goes down and comes back right away.
 */
export class SpacedRepetitionPolicy {
  next(currentLevel: number, score: number, now: Date): MasteryState {
    const level = this.nextLevel(currentLevel, score);
    // A forgotten item is due again right away, whatever its new level.
    const days = score < FAIL_THRESHOLD ? 0 : REVIEW_INTERVAL_DAYS[level];
    return { level, nextReviewAt: new Date(now.getTime() + days * DAY_MS) };
  }

  private nextLevel(level: number, score: number): number {
    if (score >= CORRECT_THRESHOLD) return Math.min(MAX_LEVEL, level + 1);
    if (score < FAIL_THRESHOLD) return Math.max(0, level - LEVELS_LOST_ON_FAIL);
    return level;
  }
}
