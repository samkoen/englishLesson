import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { LessonCompletion } from '@shared';
import { api } from '../api/api';
import { ApiError } from '../api/client';
import { ExerciseRunner, type RunSummary } from '../components/ExerciseRunner';
import { Stars } from '../components/Stars';
import { useApi } from '../hooks/useApi';
import { errorMessage, he } from '../i18n/he';

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const navigate = useNavigate();
  const { data: lesson, error, loading, reload } = useApi(() => api.lesson(lessonId), [lessonId]);
  const [completion, setCompletion] = useState<LessonCompletion | null>(null);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  const finish = async ({ attemptIds }: RunSummary) => {
    try {
      setCompletion(await api.completeLesson(lessonId, attemptIds));
    } catch (caught) {
      setFinishError(errorMessage(caught instanceof ApiError ? caught.code : 'UNKNOWN'));
    }
  };

  const retry = () => {
    setCompletion(null);
    setRun(run + 1);
    reload();
  };

  if (loading) return <p className="center muted">{he.lesson.loading}</p>;
  if (error || !lesson) return <p className="error center">{error}</p>;

  return (
    <div className="page lesson-page">
      <header className="lesson-header">
        <div>
          <p className="muted">{lesson.stageTitleHe}</p>
          <h1>{lesson.titleHe}</h1>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
          ✕ {he.lesson.quit}
        </button>
      </header>
      {completion ? (
        <LessonResult completion={completion} onRetry={retry} />
      ) : (
        <ExerciseRunner key={run} exercises={lesson.exercises} onFinished={finish} />
      )}
      {finishError && <p className="error">{finishError}</p>}
    </div>
  );
}

function LessonResult({ completion, onRetry }: { completion: LessonCompletion; onRetry: () => void }) {
  return (
    <div className="card result">
      <h2>{he.lesson.resultTitle}</h2>
      <Stars count={completion.stars} large />
      <p className="result-score">
        {he.lesson.yourScore}: <strong>{completion.score}%</strong>
      </p>
      <p className={completion.nextLessonUnlocked ? 'success' : 'muted'}>
        {completion.nextLessonUnlocked ? `🎉 ${he.lesson.nextUnlocked}` : he.lesson.needMore}
      </p>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          {he.lesson.retry}
        </button>
        <Link to="/" className="btn btn-primary">
          {he.lesson.backToMap}
        </Link>
      </div>
    </div>
  );
}
