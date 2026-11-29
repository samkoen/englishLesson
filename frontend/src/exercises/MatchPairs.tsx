import { useState } from 'react';
import { AutoText, En } from '../components/En';
import { Instruction } from '../components/Instruction';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

/** Tap a word on the left, then its match on the right. Tap a matched word to undo. */
export function MatchPairs({ payload, disabled, onSubmit }: ExerciseProps<'match-pairs'>) {
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const usedRights = new Set(Object.values(matches));
  const complete = Object.keys(matches).length === payload.lefts.length;

  const pickLeft = (left: string) => {
    if (matches[left]) {
      const { [left]: _removed, ...rest } = matches;
      setMatches(rest);
    }
    setSelectedLeft(left);
  };

  const pickRight = (right: string) => {
    if (!selectedLeft || usedRights.has(right)) return;
    setMatches({ ...matches, [selectedLeft]: right });
    setSelectedLeft(null);
  };

  const pairNumber = (left: string) => payload.lefts.indexOf(left) + 1;
  const leftOf = (right: string) => Object.keys(matches).find((left) => matches[left] === right);

  return (
    <div className="exercise">
      <Instruction text={payload.instructionHe} />
      <div className="match-grid" dir="ltr">
        <div className="match-column" dir="ltr">
          {payload.lefts.map((left) => (
            <button
              key={left}
              type="button"
              disabled={disabled}
              className={`match-item ${selectedLeft === left ? 'selected' : ''} ${matches[left] ? 'matched' : ''}`}
              onClick={() => pickLeft(left)}
            >
              {matches[left] && <span className="pair-badge">{pairNumber(left)}</span>}
              <En>{left}</En>
            </button>
          ))}
        </div>
        <div className="match-column">
          {payload.rights.map((right) => {
            const left = leftOf(right);
            return (
              <button
                key={right}
                type="button"
                disabled={disabled || (!!left && !selectedLeft)}
                className={`match-item ${payload.rightKind === 'image' ? 'match-image' : ''} ${left ? 'matched' : ''}`}
                onClick={() => pickRight(right)}
              >
                {left && <span className="pair-badge">{pairNumber(left)}</span>}
                <AutoText text={right} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-ghost" disabled={disabled} onClick={() => setMatches({})}>
          {he.exercise.clear}
        </button>
        <button type="button" className="btn btn-primary" disabled={disabled || !complete} onClick={() => onSubmit({ matches })}>
          {he.lesson.check}
        </button>
      </div>
    </div>
  );
}
