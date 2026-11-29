import type { PublicReadAloud, ReadAloudPayload } from '@shared';
import { AnswerChecker, CheckResult, isObject, keysOf, requireFields } from '../answer-checker';

/**
 * Speech is checked in the browser (the recording never leaves it),
 * so the server only records the score computed there.
 */
export class ReadAloudChecker implements AnswerChecker<ReadAloudPayload, PublicReadAloud> {
  readonly type = 'read-aloud' as const;

  validate(payload: ReadAloudPayload): string[] {
    return requireFields(payload, ['text']);
  }

  toPublicView(payload: ReadAloudPayload): PublicReadAloud {
    return {
      instructionHe: payload.instructionHe,
      text: payload.text,
      accept: payload.accept ?? [],
      hintHe: payload.hintHe,
    };
  }

  check(payload: ReadAloudPayload, answer: unknown): CheckResult {
    const score = isObject(answer) && typeof answer.score === 'number' ? answer.score : 0;
    return { score, correctAnswer: payload.text };
  }

  itemKeys(payload: ReadAloudPayload): string[] {
    return keysOf(payload.itemKey);
  }
}
