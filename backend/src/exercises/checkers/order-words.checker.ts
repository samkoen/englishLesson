import type { OrderWordsPayload, PublicOrderWords } from '@shared';
import { shuffle } from '../../common/shuffle';
import { AnswerChecker, CheckResult, isObject, keysOf, requireFields } from '../answer-checker';

/** Maximum score when the words are not all in the right place. */
const PARTIAL_WEIGHT = 60;

export function splitSentence(sentence: string): string[] {
  return sentence.trim().split(/\s+/);
}

export class OrderWordsChecker implements AnswerChecker<OrderWordsPayload, PublicOrderWords> {
  readonly type = 'order-words' as const;

  validate(payload: OrderWordsPayload): string[] {
    return requireFields(payload, ['sentence']);
  }

  toPublicView(payload: OrderWordsPayload): PublicOrderWords {
    return {
      instructionHe: payload.instructionHe,
      words: shuffle(splitSentence(payload.sentence)),
      translationHe: payload.translationHe,
    };
  }

  check(payload: OrderWordsPayload, answer: unknown): CheckResult {
    const expected = splitSentence(payload.sentence);
    const given = isObject(answer) && Array.isArray(answer.words) ? answer.words : [];
    const wellPlaced = expected.filter((word, index) => given[index] === word).length;
    const exact = wellPlaced === expected.length && given.length === expected.length;
    const score = exact ? 100 : (wellPlaced / expected.length) * PARTIAL_WEIGHT;
    return { score, correctAnswer: payload.sentence };
  }

  itemKeys(payload: OrderWordsPayload): string[] {
    return keysOf(payload.itemKey);
  }
}
