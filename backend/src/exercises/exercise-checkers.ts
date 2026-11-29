import { AnswerChecker } from './answer-checker';
import { BuildWordChecker } from './checkers/build-word.checker';
import { DictationChecker } from './checkers/dictation.checker';
import { FillBlankChecker } from './checkers/fill-blank.checker';
import { FlashcardChecker } from './checkers/flashcard.checker';
import { ListenAndChooseChecker } from './checkers/listen-and-choose.checker';
import { MatchPairsChecker } from './checkers/match-pairs.checker';
import { OrderWordsChecker } from './checkers/order-words.checker';
import { ReadAloudChecker } from './checkers/read-aloud.checker';

/** Every exercise type known by the server. A new type only needs a new entry here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EXERCISE_CHECKERS: AnswerChecker<any, any>[] = [
  new ListenAndChooseChecker(),
  new MatchPairsChecker(),
  new BuildWordChecker(),
  new ReadAloudChecker(),
  new FlashcardChecker(),
  new DictationChecker(),
  new OrderWordsChecker(),
  new FillBlankChecker(),
];
