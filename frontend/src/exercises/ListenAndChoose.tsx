import { useState } from 'react';
import { AutoText } from '../components/En';
import { Instruction } from '../components/Instruction';
import { SpeakButtons } from '../components/SpeakButtons';
import type { ExerciseProps } from './types';

export function ListenAndChoose({ payload, disabled, onSubmit }: ExerciseProps<'listen-and-choose'>) {
  const [choice, setChoice] = useState<string | null>(null);

  const choose = (option: string) => {
    if (disabled) return;
    setChoice(option);
    onSubmit({ choice: option });
  };

  return (
    <div className="exercise">
      <Instruction text={payload.instructionHe} />
      <SpeakButtons text={payload.speak} autoPlay large />
      <div className="options">
        {payload.options.map((option) => (
          <button
            key={option}
            type="button"
            className={`option ${choice === option ? 'selected' : ''}`}
            disabled={disabled}
            onClick={() => choose(option)}
          >
            <AutoText text={option} />
          </button>
        ))}
      </div>
    </div>
  );
}
