import { Injectable, NotFoundException } from '@nestjs/common';
import { AnswerChecker } from './answer-checker';
import { EXERCISE_CHECKERS } from './exercise-checkers';

@Injectable()
export class AnswerCheckerRegistry {
  private readonly checkers = new Map(EXERCISE_CHECKERS.map((checker) => [checker.type, checker]));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  get(type: string): AnswerChecker<any, any> {
    const checker = this.checkers.get(type as AnswerChecker['type']);
    if (!checker) throw new NotFoundException(`Unknown exercise type "${type}"`);
    return checker;
  }
}
