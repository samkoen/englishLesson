import type { BuildWordPayload, PublicBuildWord } from '@shared';
import { shuffle } from '../../common/shuffle';
import { AnswerChecker, CheckResult, keysOf, readString, requireFields } from '../answer-checker';

/** Maximum score when some letters are in the right place but the word is wrong. */
const PARTIAL_WEIGHT = 60;

export class BuildWordChecker implements AnswerChecker<BuildWordPayload, PublicBuildWord> {
  readonly type = 'build-word' as const;

  validate(payload: BuildWordPayload): string[] {
    return requireFields(payload, ['word']);
  }

  toPublicView(payload: BuildWordPayload): PublicBuildWord {
    return {
      instructionHe: payload.instructionHe,
      speak: payload.speak ?? payload.word,
      letters: shuffle([...payload.word.split(''), ...(payload.extraLetters ?? [])]),
    };
  }

  check(payload: BuildWordPayload, answer: unknown): CheckResult {
    const built = readString(answer, 'word').toLowerCase();
    const expected = payload.word.toLowerCase();
    if (built === expected) return { score: 100, correctAnswer: payload.word };
    const wellPlaced = [...expected].filter((letter, index) => built[index] === letter).length;
    return { score: (wellPlaced / expected.length) * PARTIAL_WEIGHT, correctAnswer: payload.word };
  }

  itemKeys(payload: BuildWordPayload): string[] {
    return keysOf(payload.itemKey);
  }
}
