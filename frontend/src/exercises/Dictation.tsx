import { useState, type FormEvent } from 'react';
import { Instruction } from '../components/Instruction';
import { SpeakButtons } from '../components/SpeakButtons';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

export function Dictation({ payload, disabled, onSubmit }: ExerciseProps<'dictation'>) {
  const [text, setText] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim()) onSubmit({ text });
  };

  return (
    <form className="exercise" onSubmit={submit}>
      <Instruction text={payload.instructionHe} />
      <SpeakButtons text={payload.speak} autoPlay large />
      <p className="hint">{he.exercise.lettersCount(payload.length)}</p>
      <input
        className="text-answer"
        dir="ltr"
        lang="en"
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder={he.exercise.typeHere}
        value={text}
        disabled={disabled}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={disabled || !text.trim()}>
          {he.lesson.check}
        </button>
      </div>
    </form>
  );
}
