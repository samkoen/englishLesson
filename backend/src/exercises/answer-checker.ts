import type { ExerciseType } from '@shared';

export interface CheckResult {
  /** Score between 0 and 100. */
  score: number;
  /** Correct answer shown to the student after a mistake. */
  correctAnswer?: string;
  /** Score per item when one exercise trains several letters or words (e.g. match-pairs). */
  itemScores?: Record<string, number>;
}

/**
 * Common contract of every exercise type on the server.
 * Adding a new type = writing a new class that implements this interface
 * and listing it in exercise-checkers.ts.
 */
export interface AnswerChecker<TPayload = unknown, TPublic = unknown> {
  readonly type: ExerciseType;
  /** Returns the problems found in a payload written in the content files. */
  validate(payload: TPayload): string[];
  /** Removes the answers before sending the exercise to the browser. */
  toPublicView(payload: TPayload): TPublic;
  /** Grades an answer. The answer comes from the browser and is not trusted. */
  check(payload: TPayload, answer: unknown): CheckResult;
  /** Letter or word keys trained by this exercise. */
  itemKeys(payload: TPayload): string[];
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readString(answer: unknown, field: string): string {
  if (!isObject(answer) || typeof answer[field] !== 'string') return '';
  return answer[field] as string;
}

export function requireFields(payload: unknown, fields: string[]): string[] {
  if (!isObject(payload)) return ['payload must be an object'];
  return fields.filter((field) => payload[field] === undefined).map((field) => `missing "${field}"`);
}

export function keysOf(itemKey: string | undefined): string[] {
  return itemKey ? [itemKey] : [];
}
