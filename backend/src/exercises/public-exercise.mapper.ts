import { Injectable } from '@nestjs/common';
import type { PublicExercise } from '@shared';
import { AnswerCheckerRegistry } from './answer-checker.registry';

export interface StoredExercise {
  id: string;
  order: number;
  type: string;
  payload: unknown;
}

/** Converts a stored exercise into the version that is safe to send to the browser. */
@Injectable()
export class PublicExerciseMapper {
  constructor(private readonly registry: AnswerCheckerRegistry) {}

  toPublic(exercise: StoredExercise): PublicExercise {
    return {
      id: exercise.id,
      order: exercise.order,
      type: exercise.type as PublicExercise['type'],
      payload: this.registry.get(exercise.type).toPublicView(exercise.payload),
    };
  }
}
