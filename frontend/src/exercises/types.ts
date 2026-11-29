import type { ComponentType } from 'react';
import type { AnswerByType, ExerciseType, PublicPayloadByType } from '@shared';

/** Common contract of every exercise component. */
export interface ExerciseProps<T extends ExerciseType> {
  payload: PublicPayloadByType[T];
  /** True while the answer is being graded or once it has been graded. */
  disabled: boolean;
  onSubmit: (answer: AnswerByType[T]) => void;
}

export type ExerciseComponent<T extends ExerciseType> = ComponentType<ExerciseProps<T>>;

export type ExerciseRegistry = { [T in ExerciseType]: ExerciseComponent<T> };
