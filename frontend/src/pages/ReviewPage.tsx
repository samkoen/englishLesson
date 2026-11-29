import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api';
import { ExerciseRunner, type RunSummary } from '../components/ExerciseRunner';
import { useApi } from '../hooks/useApi';
import { he } from '../i18n/he';

export function ReviewPage() {
  const { data: session, error, loading } = useApi(() => api.review());
  const [started, setStarted] = useState(false);
  const [average, setAverage] = useState<number | null>(null);

  const finish = ({ scores }: RunSummary) => {
    const total = scores.reduce((sum, score) => sum + score, 0);
    setAverage(Math.round(total / Math.max(scores.length, 1)));
  };

  if (loading) return <p className="center muted">{he.lesson.loading}</p>;
  if (error || !session) return <p className="error center">{error}</p>;

  return (
    <div className="page">
      <h1>{he.review.title}</h1>
      {session.exercises.length === 0 ? (
        <div className="card center">
          <p className="big-emoji">✅</p>
          <p>{he.review.empty}</p>
          <Link to="/" className="btn btn-primary">
            {he.lesson.backToMap}
          </Link>
        </div>
      ) : average !== null ? (
        <div className="card result">
          <h2>{he.review.done}</h2>
          <p className="result-score">
            {he.review.average}: <strong>{average}%</strong>
          </p>
          <Link to="/dashboard" className="btn btn-primary">
            {he.nav.dashboard}
          </Link>
        </div>
      ) : started ? (
        <ExerciseRunner exercises={session.exercises} onFinished={finish} />
      ) : (
        <div className="card center">
          <p className="big-emoji">🔁</p>
          <p>{he.review.intro(session.exercises.length)}</p>
          <button type="button" className="btn btn-primary" onClick={() => setStarted(true)}>
            {he.review.start}
          </button>
        </div>
      )}
    </div>
  );
}
