import { BuildWord } from './BuildWord';
import { Dictation } from './Dictation';
import { FillBlank } from './FillBlank';
import { Flashcard } from './Flashcard';
import { ListenAndChoose } from './ListenAndChoose';
import { MatchPairs } from './MatchPairs';
import { OrderWords } from './OrderWords';
import { ReadAloud } from './ReadAloud';
import type { ExerciseRegistry } from './types';

/** One component per exercise type. A new type only needs a new entry here. */
export const exerciseComponents: ExerciseRegistry = {
  'listen-and-choose': ListenAndChoose,
  'match-pairs': MatchPairs,
  'build-word': BuildWord,
  'read-aloud': ReadAloud,
  flashcard: Flashcard,
  dictation: Dictation,
  'order-words': OrderWords,
  'fill-blank': FillBlank,
};
