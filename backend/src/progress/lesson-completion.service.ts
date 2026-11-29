import { ForbiddenException, Injectable } from '@nestjs/common';
import type { LessonCompletion } from '@shared';
import { ScoringService } from '../scoring/scoring.service';
import { ProgressRepository } from './progress.repository';
import { UnlockService } from './unlock.service';

@Injectable()
export class LessonCompletionService {
  constructor(
    private readonly repository: ProgressRepository,
    private readonly unlock: UnlockService,
    private readonly scoring: ScoringService,
  ) {}

  /** Closes a lesson from the attempts made during this session, and keeps the best result. */
  async complete(userId: string, lessonId: string, attemptIds: string[]): Promise<LessonCompletion> {
    if (!(await this.unlock.isLessonUnlocked(userId, lessonId))) {
      throw new ForbiddenException('LESSON_LOCKED');
    }
    const score = await this.computeScore(userId, lessonId, attemptIds);
    const stars = this.scoring.starsFor(score);
    const previous = await this.repository.findOneLessonProgress(userId, lessonId);
    const bestScore = Math.max(score, previous?.bestScore ?? 0);
    const bestStars = Math.max(stars, previous?.stars ?? 0);
    await this.repository.saveLessonProgress({
      userId,
      lessonId,
      bestScore,
      stars: bestStars,
      completedAt: new Date(),
    });
    return {
      lessonId,
      score,
      stars,
      bestScore,
      bestStars,
      nextLessonUnlocked: await this.isNextLessonUnlocked(userId, lessonId),
    };
  }

  private async computeScore(userId: string, lessonId: string, attemptIds: string[]): Promise<number> {
    const exerciseIds = (await this.repository.findLessonExerciseIds(lessonId)).map((exercise) => exercise.id);
    const attempts = await this.repository.findAttempts(userId, attemptIds);
    const lessonExercises = new Set(exerciseIds);
    // Attempts are sorted oldest first, so the last answer to each exercise wins.
    const scoreByExercise = new Map<string, number>();
    attempts
      .filter((attempt) => lessonExercises.has(attempt.exerciseId))
      .forEach((attempt) => scoreByExercise.set(attempt.exerciseId, attempt.score));
    return this.scoring.lessonScore(exerciseIds, scoreByExercise);
  }

  private async isNextLessonUnlocked(userId: string, lessonId: string): Promise<boolean> {
    const state = await this.unlock.getState(userId);
    const lessons = state.structure.flatMap((stage) => stage.lessons.map((lesson) => lesson.id));
    const next = lessons[lessons.indexOf(lessonId) + 1];
    return next !== undefined && state.lessonIds.has(next);
  }
}
