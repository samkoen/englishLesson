import { Link } from 'react-router-dom';
import { api } from '../api/api';
import { En } from '../components/En';
import { useApi } from '../hooks/useApi';
import { he } from '../i18n/he';

/** "letter:b" → "B b", "word:cat" → "cat". */
function itemLabel(itemKey: string): string {
  const [kind, value = itemKey] = itemKey.split(':');
  return kind === 'letter' ? `${value.toUpperCase()} ${value}` : value;
}

export function DashboardPage() {
  const { data, error, loading } = useApi(() => api.dashboard());

  if (loading) return <p className="center muted">{he.lesson.loading}</p>;
  if (error || !data) return <p className="error center">{error}</p>;

  return (
    <div className="page">
      <h1>{he.dashboard.hello(data.displayName)}</h1>
      <div className="stat-row">
        <div className="card stat">
          <span className="stat-value">🔥 {data.streakDays}</span>
          <span className="stat-label">{he.dashboard.streak}</span>
        </div>
        <div className="card stat">
          <span className="stat-value">⭐ {data.totalStars}</span>
          <span className="stat-label">{he.dashboard.stars}</span>
        </div>
        <Link to="/review" className="card stat stat-link">
          <span className="stat-value">🔁 {data.reviewDueCount}</span>
          <span className="stat-label">{he.dashboard.toReview}</span>
        </Link>
      </div>

      <section className="card">
        <h2>{he.dashboard.stages}</h2>
        {data.stages.map((stage) => {
          const percent = stage.totalLessons ? Math.round((stage.completedLessons / stage.totalLessons) * 100) : 0;
          return (
            <div key={stage.stageId} className="stage-progress">
              <div className="stage-progress-head">
                <span>{stage.titleHe}</span>
                <span className="muted">
                  {he.dashboard.lessonsDone(stage.completedLessons, stage.totalLessons)} · ⭐ {stage.stars}/{stage.maxStars}
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="card">
        <h2>{he.dashboard.weakPoints}</h2>
        {data.weakItems.length === 0 ? (
          <p className="muted">{he.dashboard.noWeakPoints}</p>
        ) : (
          <>
            <div className="chips">
              {data.weakItems.map((item) => (
                <span key={item.itemKey} className="chip">
                  <En>{itemLabel(item.itemKey)}</En>
                </span>
              ))}
            </div>
            <Link to="/review" className="btn btn-primary">
              {he.dashboard.goReview}
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
