import type { FlashcardPayload, FlashcardRating, PublicFlashcard } from '@shared';
import { AnswerChecker, CheckResult, keysOf, readString, requireFields } from '../answer-checker';

const SCORE_BY_RATING: Record<FlashcardRating, number> = {
  again: 0,
  hard: 50,
  good: 85,
  easy: 100,
};

/** Self-assessed card: the student says how well they knew the back side. */
export class FlashcardChecker implements AnswerChecker<FlashcardPayload, PublicFlashcard> {
  readonly type = 'flashcard' as const;

  validate(payload: FlashcardPayload): string[] {
    return requireFields(payload, ['front', 'back']);
  }

  toPublicView(payload: FlashcardPayload): PublicFlashcard {
    return { front: payload.front, back: payload.back, image: payload.image };
  }

  check(_payload: FlashcardPayload, answer: unknown): CheckResult {
    const rating = readString(answer, 'rating') as FlashcardRating;
    return { score: SCORE_BY_RATING[rating] ?? 0 };
  }

  itemKeys(payload: FlashcardPayload): string[] {
    return keysOf(payload.itemKey);
  }
}
