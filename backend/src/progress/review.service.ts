import { Injectable } from '@nestjs/common';
import { Exercise } from '@prisma/client';
import type { ReviewSession } from '@shared';
import { shuffle } from '../common/shuffle';
import { PublicExerciseMapper } from '../exercises/public-exercise.mapper';
import { ProgressRepository } from './progress.repository';
import { UnlockService } from './unlock.service';

const REVIEW_SIZE = 10;
const DUE_ITEMS_LOOKUP = 30;

/** Builds today's review: one exercise per letter or word that is due. */
@Injectable()
export class ReviewService {
  constructor(
    private readonly repository: ProgressRepository,
    private readonly unlock: UnlockService,
    private readonly mapper: PublicExerciseMapper,
  ) {}

  async getSession(userId: string): Promise<ReviewSession> {
    const dueItems = await this.repository.findDueItems(userId, new Date(), DUE_ITEMS_LOOKUP);
    if (dueItems.length === 0) return { exercises: [] };
    const [state, candidates] = await Promise.all([
      this.unlock.getState(userId),
      this.repository.findExercisesForItems(dueItems.map((item) => item.itemKey)),
    ]);
    const available = candidates.filter((exercise) => state.lessonIds.has(exercise.lessonId));
    const picked = this.onePerItem(dueItems.map((item) => item.itemKey), available);
    return {
      exercises: picked.slice(0, REVIEW_SIZE).map((exercise, index) => ({
        ...this.mapper.toPublic(exercise),
        order: index + 1,
      })),
    };
  }

  private onePerItem(itemKeys: string[], exercises: Exercise[]): Exercise[] {
    return itemKeys.flatMap((itemKey) => {
      const options = shuffle(exercises.filter((exercise) => exercise.itemKey === itemKey));
      return options.length > 0 ? [options[0]] : [];
    });
  }
}
