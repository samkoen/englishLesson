import type { MatchPairsPayload, PublicMatchPairs } from '@shared';
import { shuffle } from '../../common/shuffle';
import { AnswerChecker, CheckResult, isObject, requireFields } from '../answer-checker';

export class MatchPairsChecker implements AnswerChecker<MatchPairsPayload, PublicMatchPairs> {
  readonly type = 'match-pairs' as const;

  validate(payload: MatchPairsPayload): string[] {
    const errors = requireFields(payload, ['pairs']);
    if (errors.length > 0) return errors;
    const lefts = payload.pairs.map((pair) => pair.left);
    if (new Set(lefts).size !== lefts.length) errors.push('left values must be unique');
    if (payload.itemKeys && payload.itemKeys.length !== payload.pairs.length) {
      errors.push('itemKeys must have one key per pair');
    }
    return errors;
  }

  toPublicView(payload: MatchPairsPayload): PublicMatchPairs {
    return {
      instructionHe: payload.instructionHe,
      lefts: payload.pairs.map((pair) => pair.left),
      rights: shuffle(payload.pairs.map((pair) => pair.right)),
      rightKind: payload.rightKind ?? 'text',
    };
  }

  check(payload: MatchPairsPayload, answer: unknown): CheckResult {
    const matches = isObject(answer) && isObject(answer.matches) ? answer.matches : {};
    const results = payload.pairs.map((pair) => matches[pair.left] === pair.right);
    const goodCount = results.filter(Boolean).length;
    const itemScores: Record<string, number> = {};
    payload.itemKeys?.forEach((key, index) => (itemScores[key] = results[index] ? 100 : 0));
    return {
      score: (goodCount / payload.pairs.length) * 100,
      correctAnswer: payload.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(', '),
      itemScores,
    };
  }

  itemKeys(payload: MatchPairsPayload): string[] {
    return payload.itemKeys ?? [];
  }
}
