import { useState } from 'react';
import { En } from '../components/En';
import { Instruction } from '../components/Instruction';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

export function OrderWords({ payload, disabled, onSubmit }: ExerciseProps<'order-words'>) {
  const [picked, setPicked] = useState<number[]>([]);
  const sentence = picked.map((index) => payload.words[index]);
  const complete = picked.length === payload.words.length;

  return (
    <div className="exercise">
      <Instruction text={payload.instructionHe} />
      {payload.translationHe && (
        <p className="translation">
          {he.exercise.translation} <strong>{payload.translationHe}</strong>
        </p>
      )}
      <div className="sentence-line" dir="ltr">
        {sentence.length === 0 ? (
          <span className="placeholder">…</span>
        ) : (
          sentence.map((word, position) => (
            <button
              key={position}
              type="button"
              className="tile tile-word placed"
              disabled={disabled}
              onClick={() => setPicked(picked.filter((_, i) => i !== position))}
            >
              <En>{word}</En>
            </button>
          ))
        )}
      </div>
      <div className="letter-tiles" dir="ltr">
        {payload.words.map((word, index) => (
          <button
            key={index}
            type="button"
            className="tile tile-word"
            disabled={disabled || picked.includes(index)}
            onClick={() => setPicked([...picked, index])}
          >
            <En>{word}</En>
          </button>
        ))}
      </div>
      <div className="actions">
        <button type="button" className="btn btn-ghost" disabled={disabled || picked.length === 0} onClick={() => setPicked([])}>
          {he.exercise.clear}
        </button>
        <button type="button" className="btn btn-primary" disabled={disabled || !complete} onClick={() => onSubmit({ words: sentence })}>
          {he.lesson.check}
        </button>
      </div>
    </div>
  );
}
