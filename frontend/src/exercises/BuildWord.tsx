import { useState } from 'react';
import { En } from '../components/En';
import { Instruction } from '../components/Instruction';
import { SpeakButtons } from '../components/SpeakButtons';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

/** Letters are tapped in order to build the word that was heard. */
export function BuildWord({ payload, disabled, onSubmit }: ExerciseProps<'build-word'>) {
  // Indexes into payload.letters, because the same letter may appear twice.
  const [picked, setPicked] = useState<number[]>([]);
  const word = picked.map((index) => payload.letters[index]).join('');

  return (
    <div className="exercise">
      <Instruction text={payload.instructionHe} />
      <SpeakButtons text={payload.speak} autoPlay large />
      <div className="word-slots" dir="ltr">
        {word ? <En className="built-word">{word}</En> : <span className="placeholder">_ _ _</span>}
      </div>
      <div className="letter-tiles" dir="ltr">
        {payload.letters.map((letter, index) => (
          <button
            key={index}
            type="button"
            className="tile"
            disabled={disabled || picked.includes(index)}
            onClick={() => setPicked([...picked, index])}
          >
            <En>{letter}</En>
          </button>
        ))}
      </div>
      <div className="actions">
        <button type="button" className="btn btn-ghost" disabled={disabled || picked.length === 0} onClick={() => setPicked(picked.slice(0, -1))}>
          {he.exercise.undo}
        </button>
        <button type="button" className="btn btn-primary" disabled={disabled || picked.length === 0} onClick={() => onSubmit({ word })}>
          {he.lesson.check}
        </button>
      </div>
    </div>
  );
}
