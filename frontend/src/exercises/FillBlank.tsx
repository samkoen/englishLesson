import { useState, type FormEvent } from 'react';
import { En } from '../components/En';
import { Instruction } from '../components/Instruction';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

export function FillBlank({ payload, disabled, onSubmit }: ExerciseProps<'fill-blank'>) {
  const [text, setText] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim()) onSubmit({ text });
  };

  const choose = (option: string) => {
    setText(option);
    onSubmit({ text: option });
  };

  return (
    <form className="exercise" onSubmit={submit}>
      <Instruction text={payload.instructionHe} />
      <p className="blank-sentence" dir="ltr" lang="en">
        {payload.before && <span>{payload.before} </span>}
        <span className={`blank ${text ? 'filled' : ''}`}>{text || '____'}</span>
        {payload.after && <span> {payload.after}</span>}
      </p>
      {payload.hintHe && <p className="hint">💡 {payload.hintHe}</p>}
      {payload.options ? (
        <div className="options">
          {payload.options.map((option) => (
            <button key={option} type="button" className={`option ${text === option ? 'selected' : ''}`} disabled={disabled} onClick={() => choose(option)}>
              <En>{option}</En>
            </button>
          ))}
        </div>
      ) : (
        <>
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
        </>
      )}
    </form>
  );
}
