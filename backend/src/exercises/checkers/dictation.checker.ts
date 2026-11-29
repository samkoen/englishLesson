import type { DictationPayload, PublicDictation } from '@shared';
import { normalizeText, similarity } from '../../common/text';
import { AnswerChecker, CheckResult, keysOf, readString, requireFields } from '../answer-checker';

/** Maximum score for a word with spelling mistakes. */
const PARTIAL_WEIGHT = 70;

export class DictationChecker implements AnswerChecker<DictationPayload, PublicDictation> {
  readonly type = 'dictation' as const;

  validate(payload: DictationPayload): string[] {
    return requireFields(payload, ['word']);
  }

  toPublicView(payload: DictationPayload): PublicDictation {
    return {
      instructionHe: payload.instructionHe,
      speak: payload.speak ?? payload.word,
      length: payload.word.length,
    };
  }

  check(payload: DictationPayload, answer: unknown): CheckResult {
    const written = normalizeText(readString(answer, 'text'));
    const expected = normalizeText(payload.word);
    if (written === expected) return { score: 100, correctAnswer: payload.word };
    return { score: similarity(written, expected) * PARTIAL_WEIGHT, correctAnswer: payload.word };
  }

  itemKeys(payload: DictationPayload): string[] {
    return keysOf(payload.itemKey);
  }
}
