import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AttemptResult } from '@shared';
import { CheckResult } from '../exercises/answer-checker';
import { AnswerCheckerRegistry } from '../exercises/answer-checker.registry';
import { MasteryService } from '../progress/mastery.service';
import { UnlockService } from '../progress/unlock.service';
import { CORRECT_THRESHOLD } from '../scoring/scoring.constants';
import { ScoringService } from '../scoring/scoring.service';
import { AttemptsRepository } from './attempts.repository';

@Injectable()
export class AttemptsService {
  constructor(
    private readonly repository: AttemptsRepository,
    private readonly checkers: AnswerCheckerRegistry,
    private readonly scoring: ScoringService,
    private readonly unlock: UnlockService,
    private readonly mastery: MasteryService,
  ) {}

  /** Grades an answer on the server, stores it and updates spaced repetition. */
  async submit(userId: string, exerciseId: string, answer: unknown): Promise<AttemptResult> {
    const exercise = await this.repository.findExercise(exerciseId);
    if (!exercise) throw new NotFoundException('EXERCISE_NOT_FOUND');
    if (!(await this.unlock.isLessonUnlocked(userId, exercise.lessonId))) {
      throw new ForbiddenException('LESSON_LOCKED');
    }
    const checker = this.checkers.get(exercise.type);
    const result = checker.check(exercise.payload, answer);
    const score = this.scoring.clamp(result.score);
    const attempt = await this.repository.create(userId, exerciseId, answer as Prisma.InputJsonValue, score);
    await this.mastery.record(userId, this.scoreByItem(checker.itemKeys(exercise.payload), result, score));
    const correct = score >= CORRECT_THRESHOLD;
    return {
      attemptId: attempt.id,
      score,
      correct,
      correctAnswer: score < 100 ? result.correctAnswer : undefined,
    };
  }

  private scoreByItem(itemKeys: string[], result: CheckResult, score: number): Record<string, number> {
    if (result.itemScores && Object.keys(result.itemScores).length > 0) return result.itemScores;
    return Object.fromEntries(itemKeys.map((key) => [key, score]));
  }
}
