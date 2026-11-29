import type { FillBlankPayload, PublicFillBlank } from '@shared';
import { shuffle } from '../../common/shuffle';
import { normalizeText } from '../../common/text';
import { AnswerChecker, CheckResult, keysOf, readString, requireFields } from '../answer-checker';

/** The answer may list accepted alternatives separated by "|" (for example: am|'m). */
export class FillBlankChecker implements AnswerChecker<FillBlankPayload, PublicFillBlank> {
  readonly type = 'fill-blank' as const;

  validate(payload: FillBlankPayload): string[] {
    const errors = requireFields(payload, ['before', 'after', 'answer']);
    if (errors.length === 0 && payload.options && !payload.options.includes(this.mainAnswer(payload))) {
      errors.push('first accepted answer must be one of the options');
    }
    return errors;
  }

  toPublicView(payload: FillBlankPayload): PublicFillBlank {
    return {
      instructionHe: payload.instructionHe,
      before: payload.before,
      after: payload.after,
      options: payload.options ? shuffle(payload.options) : undefined,
      hintHe: payload.hintHe,
    };
  }

  check(payload: FillBlankPayload, answer: unknown): CheckResult {
    const given = normalizeText(readString(answer, 'text'));
    const accepted = payload.answer.split('|').map(normalizeText);
    return { score: accepted.includes(given) ? 100 : 0, correctAnswer: this.mainAnswer(payload) };
  }

  itemKeys(payload: FillBlankPayload): string[] {
    return keysOf(payload.itemKey);
  }

  private mainAnswer(payload: FillBlankPayload): string {
    return payload.answer.split('|')[0];
  }
}
