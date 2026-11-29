import { useState } from 'react';
import type { AttemptResult, ExerciseType, PublicExercise } from '@shared';
import { ApiError } from '../api/client';
import { api } from '../api/api';
import { exerciseComponents } from '../exercises/registry';
import type { ExerciseComponent } from '../exercises/types';
import { errorMessage, he } from '../i18n/he';
import { AutoText } from './En';

export interface RunSummary {
  attemptIds: string[];
  scores: number[];
}

interface Props {
  exercises: PublicExercise[];
  onFinished: (summary: RunSummary) => void;
}

/** Plays a list of exercises one by one; each answer is graded by the server. */
export function ExerciseRunner({ exercises, onFinished }: Props) {
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<RunSummary>({ attemptIds: [], scores: [] });
  const exercise = exercises[index];
  const isLast = index === exercises.length - 1;

  const submit = async (answer: unknown) => {
    setSending(true);
    setError(null);
    try {
      const graded = await api.submitAttempt(exercise.id, answer);
      setResult(graded);
      setSummary((previous) => ({
        attemptIds: [...previous.attemptIds, graded.attemptId],
        scores: [...previous.scores, graded.score],
      }));
    } catch (caught) {
      setError(errorMessage(caught instanceof ApiError ? caught.code : 'UNKNOWN'));
    } finally {
      setSending(false);
    }
  };

  const next = () => {
    if (isLast) return onFinished(summary);
    setResult(null);
    setIndex(index + 1);
  };

  const Component = exerciseComponents[exercise.type] as ExerciseComponent<ExerciseType>;

  return (
    <div className="runner">
      <div className="progress-bar" aria-label={he.lesson.exerciseOf(index + 1, exercises.length)}>
        <div className="progress-fill" style={{ width: `${((index + (result ? 1 : 0)) / exercises.length) * 100}%` }} />
      </div>
      <p className="step-label">{he.lesson.exerciseOf(index + 1, exercises.length)}</p>
      <div className="card exercise-card">
        <Component key={exercise.id} payload={exercise.payload} disabled={sending || result !== null} onSubmit={submit} />
      </div>
      {error && <p className="error">{error}</p>}
      {result && <Feedback result={result} isLast={isLast} onNext={next} />}
    </div>
  );
}

function Feedback({ result, isLast, onNext }: { result: AttemptResult; isLast: boolean; onNext: () => void }) {
  const tone = result.score >= 80 ? 'good' : result.score >= 50 ? 'almost' : 'bad';
  const title = tone === 'good' ? he.lesson.correct : tone === 'almost' ? he.lesson.almost : he.lesson.wrong;
  return (
    <div className={`feedback feedback-${tone}`} role="status">
      <div>
        <strong className="feedback-title">{title}</strong>
        <span className="feedback-score">
          {he.lesson.scoreLabel}: {result.score}
        </span>
        {result.correctAnswer && (
          <p className="feedback-answer">
            {he.lesson.correctAnswerIs} <AutoText text={result.correctAnswer} />
          </p>
        )}
      </div>
      <button type="button" className="btn btn-primary" autoFocus onClick={onNext}>
        {isLast ? he.lesson.finish : he.lesson.next}
      </button>
    </div>
  );
}
