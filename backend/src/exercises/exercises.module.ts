import { Module } from '@nestjs/common';
import { AnswerCheckerRegistry } from './answer-checker.registry';
import { PublicExerciseMapper } from './public-exercise.mapper';

@Module({
  providers: [AnswerCheckerRegistry, PublicExerciseMapper],
  exports: [AnswerCheckerRegistry, PublicExerciseMapper],
})
export class ExercisesModule {}
