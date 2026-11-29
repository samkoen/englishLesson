import { useState } from 'react';
import type { FlashcardRating } from '@shared';
import { AutoText, En } from '../components/En';
import { SpeakButtons } from '../components/SpeakButtons';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

const RATINGS: FlashcardRating[] = ['again', 'hard', 'good', 'easy'];

export function Flashcard({ payload, disabled, onSubmit }: ExerciseProps<'flashcard'>) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="exercise">
      <button type="button" className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(true)}>
        {payload.image && <span className="flashcard-image">{payload.image}</span>}
        <En className="flashcard-front">{payload.front}</En>
        {flipped ? <AutoText className="flashcard-back" text={payload.back} /> : <span className="hint">{he.exercise.showBack}</span>}
      </button>
      <SpeakButtons text={payload.front} autoPlay />
      {flipped && (
        <>
          <p className="instruction">{he.exercise.rateQuestion}</p>
          <div className="ratings">
            {RATINGS.map((rating) => (
              <button key={rating} type="button" className={`btn rating rating-${rating}`} disabled={disabled} onClick={() => onSubmit({ rating })}>
                {he.exercise.ratings[rating]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
