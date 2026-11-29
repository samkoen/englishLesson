import type { ListenAndChoosePayload, PublicListenAndChoose } from '@shared';
import { shuffle } from '../../common/shuffle';
import { AnswerChecker, CheckResult, keysOf, readString, requireFields } from '../answer-checker';

export class ListenAndChooseChecker
  implements AnswerChecker<ListenAndChoosePayload, PublicListenAndChoose>
{
  readonly type = 'listen-and-choose' as const;

  validate(payload: ListenAndChoosePayload): string[] {
    const errors = requireFields(payload, ['speak', 'options', 'answer']);
    if (errors.length === 0 && !payload.options.includes(payload.answer)) {
      errors.push('answer must be one of the options');
    }
    return errors;
  }

  toPublicView(payload: ListenAndChoosePayload): PublicListenAndChoose {
    return {
      instructionHe: payload.instructionHe,
      speak: payload.speak,
      options: shuffle(payload.options),
    };
  }

  check(payload: ListenAndChoosePayload, answer: unknown): CheckResult {
    const correct = readString(answer, 'choice') === payload.answer;
    return { score: correct ? 100 : 0, correctAnswer: payload.answer };
  }

  itemKeys(payload: ListenAndChoosePayload): string[] {
    return keysOf(payload.itemKey);
  }
}
