// Types shared by the frontend and the backend.
// This file only contains types, so it is erased at compile time on both sides.

export type ExerciseType =
  | 'listen-and-choose'
  | 'match-pairs'
  | 'build-word'
  | 'read-aloud'
  | 'flashcard'
  | 'dictation'
  | 'order-words'
  | 'fill-blank';

// ---------- Exercise payloads stored in the database (contain the answers) ----------

export interface ListenAndChoosePayload {
  instructionHe?: string;
  speak: string;
  options: string[];
  answer: string;
  itemKey?: string;
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface MatchPairsPayload {
  instructionHe?: string;
  pairs: MatchPair[];
  rightKind?: 'text' | 'image' | 'hebrew';
  itemKeys?: string[];
}

export interface BuildWordPayload {
  instructionHe?: string;
  word: string;
  speak?: string;
  extraLetters?: string[];
  itemKey?: string;
}

export interface ReadAloudPayload {
  instructionHe?: string;
  text: string;
  accept?: string[];
  hintHe?: string;
  itemKey?: string;
}

export interface FlashcardPayload {
  front: string;
  back: string;
  image?: string;
  itemKey?: string;
}

export interface DictationPayload {
  instructionHe?: string;
  word: string;
  speak?: string;
  itemKey?: string;
}

export interface OrderWordsPayload {
  instructionHe?: string;
  sentence: string;
  translationHe?: string;
  itemKey?: string;
}

export interface FillBlankPayload {
  instructionHe?: string;
  before: string;
  after: string;
  answer: string;
  options?: string[];
  hintHe?: string;
  itemKey?: string;
}

// ---------- Public views sent to the browser (no answers, except for speech) ----------

export interface PublicListenAndChoose {
  instructionHe?: string;
  speak: string;
  options: string[];
}

export interface PublicMatchPairs {
  instructionHe?: string;
  lefts: string[];
  rights: string[];
  rightKind: 'text' | 'image' | 'hebrew';
}

export interface PublicBuildWord {
  instructionHe?: string;
  speak: string;
  letters: string[];
}

export interface PublicReadAloud {
  instructionHe?: string;
  text: string;
  accept: string[];
  hintHe?: string;
}

export interface PublicFlashcard {
  front: string;
  back: string;
  image?: string;
}

export interface PublicDictation {
  instructionHe?: string;
  speak: string;
  length: number;
}

export interface PublicOrderWords {
  instructionHe?: string;
  words: string[];
  translationHe?: string;
}

export interface PublicFillBlank {
  instructionHe?: string;
  before: string;
  after: string;
  options?: string[];
  hintHe?: string;
}

export interface PublicPayloadByType {
  'listen-and-choose': PublicListenAndChoose;
  'match-pairs': PublicMatchPairs;
  'build-word': PublicBuildWord;
  'read-aloud': PublicReadAloud;
  flashcard: PublicFlashcard;
  dictation: PublicDictation;
  'order-words': PublicOrderWords;
  'fill-blank': PublicFillBlank;
}

// ---------- Answers sent by the browser ----------

export type FlashcardRating = 'again' | 'hard' | 'good' | 'easy';

export interface AnswerByType {
  'listen-and-choose': { choice: string };
  'match-pairs': { matches: Record<string, string> };
  'build-word': { word: string };
  'read-aloud': { transcript: string | null; score: number };
  flashcard: { rating: FlashcardRating };
  dictation: { text: string };
  'order-words': { words: string[] };
  'fill-blank': { text: string };
}

// ---------- API DTOs ----------

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
}

export interface PublicExercise<T extends ExerciseType = ExerciseType> {
  id: string;
  order: number;
  type: T;
  payload: PublicPayloadByType[T];
}

export interface LessonSummary {
  id: string;
  order: number;
  titleHe: string;
  unlocked: boolean;
  bestScore: number | null;
  stars: number;
}

export interface StageSummary {
  id: string;
  order: number;
  titleHe: string;
  descriptionHe: string;
  unlocked: boolean;
  lessons: LessonSummary[];
}

export interface LessonDetail {
  id: string;
  titleHe: string;
  stageTitleHe: string;
  exercises: PublicExercise[];
}

export interface AttemptRequest {
  exerciseId: string;
  answer: unknown;
}

export interface AttemptResult {
  attemptId: string;
  score: number;
  correct: boolean;
  correctAnswer?: string;
}

export interface LessonCompletion {
  lessonId: string;
  score: number;
  stars: number;
  bestScore: number;
  bestStars: number;
  nextLessonUnlocked: boolean;
}

export interface StageProgress {
  stageId: string;
  titleHe: string;
  completedLessons: number;
  totalLessons: number;
  stars: number;
  maxStars: number;
}

export interface WeakItem {
  itemKey: string;
  level: number;
}

export interface Dashboard {
  displayName: string;
  streakDays: number;
  totalStars: number;
  stages: StageProgress[];
  weakItems: WeakItem[];
  reviewDueCount: number;
}

export interface ReviewSession {
  exercises: PublicExercise[];
}
