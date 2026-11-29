import { Injectable } from '@nestjs/common';
import { MAX_SCORE, STAR_THRESHOLDS } from './scoring.constants';

@Injectable()
export class ScoringService {
  /** Keeps a score inside 0..100 and rounds it. */
  clamp(score: number): number {
    if (!Number.isFinite(score)) return 0;
    return Math.round(Math.min(MAX_SCORE, Math.max(0, score)));
  }

  /** 0 to 3 stars: 1 at 60 %, 2 at 80 %, 3 at 95 %. */
  starsFor(score: number): number {
    return STAR_THRESHOLDS.filter((threshold) => score >= threshold).length;
  }

  /** Average of the exercise scores. An exercise without an answer counts as 0. */
  lessonScore(exerciseIds: string[], scoreByExercise: Map<string, number>): number {
    if (exerciseIds.length === 0) return 0;
    const total = exerciseIds.reduce((sum, id) => sum + (scoreByExercise.get(id) ?? 0), 0);
    return this.clamp(total / exerciseIds.length);
  }
}
